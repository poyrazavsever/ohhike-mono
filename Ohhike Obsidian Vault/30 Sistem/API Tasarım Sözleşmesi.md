---
id: sistem-api-tasarim-sozlesmesi
baslik: API Tasarım Sözleşmesi
tip: sistem
durum: aktif
alan: backend
guncellenme: 2026-08-12
ozet: Web ve mobile istemcilerinin kullanacağı HTTP API'nin kaynak, hata, tarih, sayfalama ve uyumluluk kurallarını tanımlar.
---

# API Tasarım Sözleşmesi

## Temel biçim

- Base path: `/api/v1`.
- JSON request/response; UTF-8.
- Kaynak adları çoğul ve İngilizce: `/activities`, `/nutrition-entries`, `/nutrition-meals`, `/foods`.
- HTTP method anlamları korunur: GET okur, POST oluşturur, PATCH kısmi değiştirir, DELETE siler.
- Başarılı create `201`, body'siz delete `204` veya geri-al desteği için temsil döndürme kararı endpoint bazında sabitlenir.
- Başarılı Faz 2 yanıtları `{ "data": ... }`, hatalar `{ "error": { "code", "message", "requestId" } }` zarfını kullanır.
- Her response `x-request-id` header'ı taşır; geçerli istemci request ID'si korunur.
- Better Auth'ın `/api/auth/*` handler'ı kütüphane hata zarfını korur; Ohhike'ın `/api/v1/*` endpoint'leri ortak `{ data }` / `{ error }` zarfını kullanır.

## Çalışan sistem endpoint'leri

| Endpoint | Anlam | HTTP |
| --- | --- | --- |
| `GET /api/v1/system/health` | Process canlılığı ve API sürümü. DB'ye bağlı değildir. | `200` |
| `GET /api/v1/system/ready` | SQLite erişimi ve migration hazırlığı. | hazırsa `200`, değilse `503` |
| `GET /api/v1/system/compatibility?client=web&clientVersion=0.1.0` | Minimum istemci sürümü uyumu. | `200`; body `compatible/unsupported` |

Runtime şemaları `@ohhike/contracts/src/system.ts` içindedir. Web aynı şemaları dış response parse etmek için kullanır.

## Çalışan auth ve kimlik endpoint'leri

| Endpoint | Anlam | HTTP |
| --- | --- | --- |
| `POST /api/auth/sign-up/email` | Better Auth email/parola hesabı ve otomatik session. | `200`; kapalı politika veya validation hata kodlu response |
| `POST /api/auth/sign-in/email` | Email/parola session oluşturma. | `200`; geçersiz bilgi `401` |
| `GET /api/auth/get-session` | Better Auth ham session görünümü. | `200` |
| `POST /api/auth/sign-out` | Aktif session'ı sonlandırma ve cookie temizleme. | `200` |
| `GET /api/v1/auth/policy` | Kayıt açık/kapalı ve parola min/max sonucu. | `200` |
| `GET /api/v1/me` | Doğrulanmış user, session sonu ve başlangıç preference değerleri. | `200`; session yoksa `401 AUTH_REQUIRED` |
| `PATCH /api/v1/me/preferences` | Kullanıcının theme ve/veya IANA timezone tercihini günceller. | `200`; validation `400`, session yoksa `401` |

Runtime şemaları `@ohhike/contracts/src/auth.ts` içindedir. Auth cookie/origin kararı [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010]] kaynağındadır.

## Çalışan activity ve Today endpoint'leri

| Endpoint | Anlam | HTTP |
| --- | --- | --- |
| `GET /api/v1/today?date=2026-08-11` | Kullanıcı timezone'una göre yerel gün activity + planning + nutrition birleşik görünümü. | `200`; session yoksa `401` |
| `GET /api/v1/activities?from=...&to=...` | UTC ISO aralığında kullanıcının activity kayıtları. | `200`; aralık geçersizse `400` |
| `POST /api/v1/activities` | Activity oluşturma. | `201`; validation hatası `400` |
| `GET /api/v1/activities/:activityId` | Tek activity okuma. | `200`; yok/başkasına aitse `404` |
| `PATCH /api/v1/activities/:activityId` | Activity kısmi güncelleme. | `200`; yok/başkasına aitse `404` |
| `DELETE /api/v1/activities/:activityId` | Activity hard delete. | `204`; yok/başkasına aitse `404` |

Runtime şemaları `@ohhike/contracts/src/activity.ts` içindedir. Activity zaman, timezone ve sahiplik semantiği [[70 Kararlar/ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği|ADR-0011]] kaynağındadır.

## Çalışan planning endpoint'leri

| Endpoint | Anlam | HTTP |
| --- | --- | --- |
| `GET /api/v1/weeks/:weekStart` | Pazartesi başlayan haftayı ve 7 günlük plan item gruplarını döndürür. | `200`; Pazartesi değilse `400` |
| `POST /api/v1/plan-items` | Plan item oluşturur ve ilgili haftayı idempotent açar. | `201`; validation hatası `400` |
| `PATCH /api/v1/plan-items/:planItemId` | Kategori, başlık, hedef veya localDate günceller. | `200`; yok/başkasına aitse `404` |
| `PATCH /api/v1/plan-items/:planItemId/complete` | Completion state'ini açar/kapatır. | `200`; yok/başkasına aitse `404` |
| `PATCH /api/v1/plan-items/:planItemId/move` | Maddeyi aynı hafta içindeki başka güne taşır. | `200`; hafta dışıysa `400` |
| `DELETE /api/v1/plan-items/:planItemId` | Plan item hard delete. | `204`; yok/başkasına aitse `404` |

Today endpoint'i Faz 5 itibarıyla `planItems` alanını da taşır. Runtime şemaları `@ohhike/contracts/src/planning.ts` ve `@ohhike/contracts/src/activity.ts` içindedir. Plan local-date kararı [[70 Kararlar/ADR-0012 - Haftalık Plan Local Date Semantiği|ADR-0012]] kaynağındadır.

## Çalışan nutrition endpoint'leri

| Endpoint | Anlam | HTTP |
| --- | --- | --- |
| `GET /api/v1/nutrition-entries?date=2026-08-11` | Yerel gün kayıtlarını ve bilinen/eksik kalori özetini döndürür. | `200`; session yoksa `401` |
| `POST /api/v1/nutrition-entries` | Note-only, calorie-only veya karma beslenme kaydı oluşturur. | `201`; validation hatası `400` |
| `GET /api/v1/nutrition-entries/:entryId` | Tek beslenme kaydını okur. | `200`; yok/başkasına aitse `404` |
| `PATCH /api/v1/nutrition-entries/:entryId` | Tarih, öğün, kalori veya notu kısmi günceller. | `200`; son içerik kaldırılırsa `400` |
| `DELETE /api/v1/nutrition-entries/:entryId` | Beslenme kaydını hard delete eder. | `204`; yok/başkasına aitse `404` |
| `GET /api/v1/foods?query=pirinç&limit=24` | Server-only katalogda Türkçe/İngilizce FTS araması yapar. | `200`; query/limit geçersizse `400` |
| `GET /api/v1/nutrition-meals?from=2026-08-01&to=2026-08-12` | Kullanıcının tarih aralığındaki snapshot kalemli öğünlerini döndürür. | `200`; aralık 366 günü aşarsa `400` |
| `POST /api/v1/nutrition-meals` | Ad/tarih ve katalog ID/gramaj kalemlerinden atomik öğün oluşturur; kaloriyi backend hesaplar. | `201`; katalog/validation hatası `400` |
| `DELETE /api/v1/nutrition-meals/:mealId` | Öğünü ve cascade kalemlerini hard delete eder. | `204`; yok/başkasına aitse `404` |

Today endpoint'i Faz 6 itibarıyla `nutritionEntries` ve `nutritionSummary` alanlarını da taşır. `knownCaloriesTotal`, hiç bilinen değer yoksa `null` olur; eksik kayıtlar `hasIncompleteCalories` ve sayaçlarla ayrıca belirtilir. Runtime şemaları `@ohhike/contracts/src/nutrition.ts` ve `activity.ts` içindedir. Karar kaynağı [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013]] notudur.

Yeni web Beslenme route'u `nutrition-meals` ve `foods` contract'larını kullanır. Eski `nutrition-entries` Today v3/geriye uyumluluk için korunur; katalog, snapshot ve server-side hesap kararı [[70 Kararlar/ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli|ADR-0015]] kaynağındadır.

## Aday endpoint haritası

```text
GET    /api/v1/system/health
GET    /api/v1/system/compatibility

```

Bu liste uygulama öncesi taslaktır; contract paketi uygulanınca endpoint gerçekliği Backend Durumu'na taşınır.

## Response yaklaşımı

- Tek kaynak doğrudan açık isimli alanla veya tutarlı `data` zarfıyla taşınır; yaklaşım bütün API'de tek olmalıdır.
- Nullable ve eksik alan aynı anlamda kullanılmaz.
- Türetilmiş toplamlar hangi kayıtların kapsandığını açıkça belirtir.
- İstemci yalnızca belgeli alanlara güvenir.

## Sayfalama

- Tarih sınırlı `today/week` sorgularında pagination gerekmez.
- Uzun geçmiş listelerinde opaque cursor tercih edilir.
- Response `items` ve `nextCursor` taşır.
- Default ve maksimum sayfa limiti sunucuda sabittir.

## Validation

- Body, path ve query ayrı runtime şemalarla doğrulanır.
- Bilinmeyen alanların reddi veya strip davranışı global olarak tutarlı olur.
- Boş string normalize edilir; `null` yalnızca alan silme anlamı belgelenmişse kabul edilir.
- Kullanıcı tarafından türetilemeyen `userId`, `createdAt` gibi alanlar request'ten alınmaz.

## Concurrency

- Mutable kaynak response'ları `updatedAt` taşır.
- Gerçek çakışma gözlenirse optimistic concurrency için version/If-Match eklenir.
- İstemci son yazan kazanır davranışını varsaymadan önce endpoint sözleşmesini izler.

## Hata kodu adları

`<DOMAIN>_<REASON>`: `AUTH_REQUIRED`, `ACTIVITY_NOT_FOUND`, `PLAN_INVALID_WEEK`, `SYSTEM_VERSION_UNSUPPORTED`.

Alan hatası makinece okunabilen alan yolu taşır. Kullanıcıya gösterilecek ayrıntı istemci dil katmanında üretilebilir.

## Contract değişikliği

- Geriye uyumlu alan eklemek mümkündür; istemciler bilinmeyen response alanlarını tolere eder.
- Alan silme, anlam değiştirme veya tür daraltma breaking değişikliktir.
- Mobile eski sürümünün dolaşımda kalacağı varsayılır; compatibility endpoint minimum/desteklenen client sürümünü bildirebilir.
