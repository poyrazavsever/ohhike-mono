---
id: sistem-veri-modeli-taslagi
baslik: Veri Modeli Taslağı
tip: sistem
durum: planlandi
alan: backend
guncellenme: 2026-08-12
ozet: MVP tablolarını, ilişkileri, constraint ve index ihtiyaçlarını migration öncesi tasarlar.
---

# Veri Modeli Taslağı

> [!important] Karma durum
> Auth core, `user_preferences`, activity, planning, legacy nutrition entry ve yapısal öğün/katalog tabloları `0001..0005` migration'larıyla uygulanmıştır. Bu not şema gerekçesi ve ilerideki değişiklikler için tasarım kaynağıdır; canlı davranış [[40 Durum/Backend Durumu|Backend Durumu]] notundadır.

## İlişki görünümü

```mermaid
erDiagram
  USER ||--|| USER_PREFERENCES : has
  USER ||--o{ ACTIVITY : owns
  USER ||--o{ NUTRITION_ENTRY : owns
  USER ||--o{ NUTRITION_MEAL : owns
  NUTRITION_MEAL ||--|{ NUTRITION_MEAL_ITEM : contains
  FOOD_CATALOG ||--o{ NUTRITION_MEAL_ITEM : references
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
  FOOD_CATALOG {
    integer id PK
    text name
    text english_name
    integer kcal_per_100g
    text emoji
    text type
  }
  NUTRITION_MEAL {
    text id PK
    text user_id FK
    text local_date
    text name
  }
  NUTRITION_MEAL_ITEM {
    text id PK
    text meal_id FK
    integer food_id FK
    integer grams
    integer calories
    text food_name_snapshot
    integer kcal_snapshot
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

Better Auth'ın gerçek `user/session/account/verification` tabloları resmi CLI ile üretildi ve `0001` Drizzle migration'ına alındı; burada alanları yeniden tanımlanmaz. `user_preferences` aynı migration'da `user.id` cascade FK, PK `user_id` ve theme CHECK constraint'iyle uygulanmıştır.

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

Tercih satırı ilk contract'lı `/me` okumasında idempotent oluşturulur. `theme=system`, `timezone=DEFAULT_TIMEZONE` default'u kullanılır.

## `activities`

| Alan | Kural |
| --- | --- |
| `id` | PK. |
| `user_id` | Zorunlu sahip FK. |
| `kind` | `walk`, `run`, `fitness`, `football`, `basketball`, `custom`. |
| `custom_kind` | `kind=custom` ise zorunlu, diğerlerinde null. |
| `started_at` | UTC instant, zorunlu. |
| `duration_seconds` | Pozitif tam sayı, üst güvenlik limiti. |
| `distance_meters` | Opsiyonel, verildiyse pozitif integer. |
| `note` | Opsiyonel plain text. |

Constraint adayları:

- `duration_seconds > 0 and duration_seconds <= 86400`.
- `distance_meters IS NULL OR distance_meters > 0`.
- custom tür/ad tutarlılığı.
- note/custom ad uzunluk üst sınırları.

Index: `(user_id, started_at)`.

Faz 4 uygulama notu: Bu tablo `0002` migration'ıyla çalışıyor. Activity contract'ı UTC ISO response döndürür; Today v1 yerel günü kullanıcı tercihindeki timezone ile hesaplar. Karar kaynağı: [[70 Kararlar/ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği|ADR-0011]].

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

Faz 6 uygulama notu: `nutrition_entries` tablosu `0004` migration'ıyla çalışıyor. `calories` nullable ve `0..100000` tam sayıdır; bilinmeyen değer `NULL` olarak saklanır. Note-veya-calorie, meal type, local date ve not uzunluğu DB CHECK constraint'leriyle; sahiplik bütün repository sorgularında `userId` ile korunur. Karar kaynağı: [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013]].

## Besin kataloğu ve yapısal öğünler

`0005` migration'ı `food_catalog`, FTS5 `food_catalog_fts`, `nutrition_meals` ve `nutrition_meal_items` yapılarını ekler.

- `food_catalog`, API içindeki 5037 satırlık JSON kaynağından ilk kullanımda seed edilir; Türkçe ve İngilizce ad FTS5 ile aranır.
- `nutrition_meals`: `id`, zorunlu sahip `user_id`, `local_date`, 1–80 karakter `name` ve UTC audit zamanları.
- `nutrition_meal_items`: cascade meal FK, katalog FK, `1..5000` gram, server-calculated kalori ve katalog ad/emoji/kcal snapshot alanları.
- `(user_id, local_date)` meal listelemesini; `(meal_id, food_id)` unique index aynı yiyeceğin öğünde iki kez oluşmasını engeller.
- Öğün + kalem insert'i tek transaction'dır. Kaynak ve gerekçe: [[70 Kararlar/ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli|ADR-0015]].

## `weekly_plans`

| Alan | Kural |
| --- | --- |
| `id` | PK. |
| `user_id` | Zorunlu sahip FK. |
| `week_start` | Yerel Pazartesi günü, `YYYY-MM-DD`. |

Unique: `(user_id, week_start)`. Boş planın ayrıca oluşturulması gerekip gerekmediği uygulama sırasında değerlendirilebilir; plan item insert'i upsert plan yapabilir.

Faz 5 uygulama notu: `weekly_plans` tablosu `0003` migration'ıyla çalışıyor. Boş hafta okumada tablo satırı zorunlu değildir; plan item oluşturma ilgili haftayı idempotent oluşturur.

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

Faz 5 uygulama notu: `plan_items` tablosu `0003` migration'ıyla çalışıyor. `completed_at` UTC instant saklar; move yalnız aynı hafta içinde hedef güne izin verir. Karar kaynağı: [[70 Kararlar/ADR-0012 - Haftalık Plan Local Date Semantiği|ADR-0012]].

## Bugün query modeli

`TodayView` kalıcı tablo değildir. Aşağıdaki kaynaklardan application query service ile oluşturulur:

- Yerel güne düşen `activities`.
- `nutrition_entries.local_date`.
- İlgili `weekly_plan` içindeki `plan_items.local_date`.

Cache MVP'de gerekli değildir. Ölçüm olmadan denormalize günlük tablo eklenmez.

Faz 6 itibarıyla Today v3 `activities`, activity summary, `planItems`, `nutritionEntries` ve eksik veriyi açık taşıyan `nutritionSummary` alanlarını aynı response içinde döndürür. Bileşim ayrı Today router'ında domain servisleri üzerinden yapılır.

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
