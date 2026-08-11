---
id: sistem-veri-modeli-taslagi
baslik: Veri Modeli Taslağı
tip: sistem
durum: planlandi
alan: backend
guncellenme: 2026-08-11
ozet: MVP tablolarını, ilişkileri, constraint ve index ihtiyaçlarını migration öncesi tasarlar.
---

# Veri Modeli Taslağı

> [!important] Planlanan şema
> Bu not uygulanmış migration değildir. Driver ve query katmanı seçildiğinde gerçek şemayla doğrulanıp [[40 Durum/Backend Durumu|Backend Durumu]] notuna yansıtılır.

## İlişki görünümü

```mermaid
erDiagram
  USER ||--|| USER_PREFERENCES : has
  USER ||--o{ ACTIVITY : owns
  USER ||--o{ NUTRITION_ENTRY : owns
  USER ||--o{ WEEKLY_PLAN : owns
  WEEKLY_PLAN ||--o{ PLAN_ITEM : contains

  USER {
    text id PK
    text email
  }
  USER_PREFERENCES {
    text user_id PK_FK
    text timezone
    text theme
    text distance_unit
  }
  ACTIVITY {
    text id PK
    text user_id FK
    text kind
    text custom_kind
    integer started_at
    integer duration_seconds
    integer distance_meters
    text note
  }
  NUTRITION_ENTRY {
    text id PK
    text user_id FK
    text local_date
    text meal_type
    integer calories
    text note
  }
  WEEKLY_PLAN {
    text id PK
    text user_id FK
    text week_start
  }
  PLAN_ITEM {
    text id PK
    text weekly_plan_id FK
    text local_date
    text category
    text title
    text target
    integer completed_at
    integer position
  }
```

Better Auth'ın gerçek user/session/account/verification tabloları kütüphane entegrasyonu tarafından üretilir; burada alanları yeniden tanımlanmaz.

## Ortak alan politikası

- Kimlikler opaque text; aday üretim UUIDv7 veya güvenli benzeridir.
- `created_at` ve `updated_at` bütün mutable domain tablolarında UTC zaman taşır.
- Boş string uygulama sınırında normalize edilir; gerçekten opsiyonel alanlar `NULL` olur.
- Boolean SQLite'ta 0/1 ve CHECK constraint ile saklanır.
- Not alanlarına makul uzunluk limiti konur.
- Kullanıcı verisi foreign key ile kullanıcıya bağlıdır; auth kullanıcı silme davranışı açık karara bağlanır.

## `user_preferences`

| Alan | Kural |
| --- | --- |
| `user_id` | PK + Better Auth user FK. |
| `timezone` | Zorunlu IANA timezone, ör. `Europe/Istanbul`. |
| `theme` | `system`, `light`, `dark`; varsayılan `system`. |
| `distance_unit` | `km` veya `mi`; varsayılan ürün locale'ine göre önerilir. |

Tercih satırı hesap açılışında veya ilk okumada güvenli default ile oluşturulur.

## `activities`

| Alan | Kural |
| --- | --- |
| `id` | PK. |
| `user_id` | Zorunlu sahip FK. |
| `kind` | `walk`, `run`, `fitness`, `football`, `basketball`, `custom`. |
| `custom_kind` | `kind=custom` ise zorunlu, diğerlerinde null. |
| `started_at` | UTC instant, zorunlu. |
| `duration_seconds` | Pozitif tam sayı, üst güvenlik limiti. |
| `distance_meters` | Opsiyonel, negatif olmayan integer. |
| `note` | Opsiyonel plain text. |

Constraint adayları:

- `duration_seconds > 0`.
- `distance_meters IS NULL OR distance_meters >= 0`.
- custom tür/ad tutarlılığı.

Index: `(user_id, started_at DESC)`.

## `nutrition_entries`

| Alan | Kural |
| --- | --- |
| `id` | PK. |
| `user_id` | Zorunlu sahip FK. |
| `local_date` | `YYYY-MM-DD`; kullanıcı gününü temsil eder. |
| `recorded_at` | UTC audit zamanı. |
| `meal_type` | Opsiyonel `breakfast/lunch/dinner/snack/other`. |
| `calories` | Opsiyonel, negatif olmayan integer ve güvenli üst limit. |
| `note` | Opsiyonel plain text. |

`calories` veya `note` alanlarından en az biri dolu olmalıdır. Index: `(user_id, local_date DESC)`.

## `weekly_plans`

| Alan | Kural |
| --- | --- |
| `id` | PK. |
| `user_id` | Zorunlu sahip FK. |
| `week_start` | Yerel Pazartesi günü, `YYYY-MM-DD`. |

Unique: `(user_id, week_start)`. Boş planın ayrıca oluşturulması gerekip gerekmediği uygulama sırasında değerlendirilebilir; plan item insert'i upsert plan yapabilir.

## `plan_items`

| Alan | Kural |
| --- | --- |
| `id` | PK. |
| `weekly_plan_id` | Cascade delete adayı FK. |
| `local_date` | İlgili plan haftasındaki gün. |
| `category` | `activity`, `nutrition`, `general`. |
| `title` | Zorunlu, kısa plain text. |
| `target` | Opsiyonel açıklama/hedef. |
| `completed_at` | Null veya UTC tamamlanma zamanı. |
| `position` | Gün içindeki kararlı sıralama. |

`local_date`, bağlı planın yedi günlük aralığında olmalıdır; SQLite cross-row CHECK yapamadığı için service/transaction katmanında doğrulanır.

Index: `(weekly_plan_id, local_date, position)`.

## Bugün query modeli

`TodayView` kalıcı tablo değildir. Aşağıdaki kaynaklardan application query service ile oluşturulur:

- Yerel güne düşen `activities`.
- `nutrition_entries.local_date`.
- İlgili `weekly_plan` içindeki `plan_items.local_date`.

Cache MVP'de gerekli değildir. Ölçüm olmadan denormalize günlük tablo eklenmez.

## Silme

- Aktivite, nutrition ve plan item için hard delete MVP adayıdır; UI kısa süreli undo sunacaksa istemci gecikmeli veya ayrı endpoint tasarımı gerekir.
- Kullanıcı hesabı silme; Better Auth kayıtları, bütün domain satırları ve yedeklerdeki varlık açısından ayrı ürün/güvenlik kararı ister.
- Audit log ve soft delete MVP kapsamında değildir.

## Migration öncesi açık kararlar

- Kimlik formatı.
- Timestamp saklama biçimi: integer epoch veya ISO text.
- Süre canonical birimi.
- Better Auth user delete hook/cascade davranışı.
- Query builder ve migration aracı.
- Nutrition'ın öğün ve günlük özet için tek tablo davranışı.
