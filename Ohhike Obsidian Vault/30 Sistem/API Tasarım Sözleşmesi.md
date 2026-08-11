---
id: sistem-api-tasarim-sozlesmesi
baslik: API Tasarım Sözleşmesi
tip: sistem
durum: planlandi
alan: backend
guncellenme: 2026-08-11
ozet: Web ve mobile istemcilerinin kullanacağı HTTP API'nin kaynak, hata, tarih, sayfalama ve uyumluluk kurallarını tanımlar.
---

# API Tasarım Sözleşmesi

## Temel biçim

- Base path: `/api/v1`.
- JSON request/response; UTF-8.
- Kaynak adları çoğul ve İngilizce: `/activities`, `/nutrition-entries`, `/plans`.
- HTTP method anlamları korunur: GET okur, POST oluşturur, PATCH kısmi değiştirir, DELETE siler.
- Başarılı create `201`, body'siz delete `204` veya geri-al desteği için temsil döndürme kararı endpoint bazında sabitlenir.

## Aday endpoint haritası

```text
GET    /api/v1/system/health
GET    /api/v1/system/compatibility
GET    /api/v1/me
PATCH  /api/v1/me/preferences

GET    /api/v1/today?date=2026-08-11
GET    /api/v1/activities?from=&to=&cursor=
POST   /api/v1/activities
GET    /api/v1/activities/:activityId
PATCH  /api/v1/activities/:activityId
DELETE /api/v1/activities/:activityId

GET    /api/v1/nutrition-entries?from=&to=&cursor=
POST   /api/v1/nutrition-entries
PATCH  /api/v1/nutrition-entries/:entryId
DELETE /api/v1/nutrition-entries/:entryId

GET    /api/v1/weeks/:weekStart
POST   /api/v1/plan-items
PATCH  /api/v1/plan-items/:itemId
DELETE /api/v1/plan-items/:itemId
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

`<DOMAIN>_<REASON>`: `AUTH_SESSION_REQUIRED`, `ACTIVITY_NOT_FOUND`, `PLAN_INVALID_WEEK`, `SYSTEM_VERSION_UNSUPPORTED`.

Alan hatası makinece okunabilen alan yolu taşır. Kullanıcıya gösterilecek ayrıntı istemci dil katmanında üretilebilir.

## Contract değişikliği

- Geriye uyumlu alan eklemek mümkündür; istemciler bilinmeyen response alanlarını tolere eder.
- Alan silme, anlam değiştirme veya tür daraltma breaking değişikliktir.
- Mobile eski sürümünün dolaşımda kalacağı varsayılır; compatibility endpoint minimum/desteklenen client sürümünü bildirebilir.
