---
id: adr-0012-haftalik-plan-local-date
baslik: ADR-0012 - Haftalık Plan Local Date Semantiği
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-11
ozet: Haftalık planlarda Pazartesi weekStart, localDate günleri, completion UTC ve userId sahiplik kararını kaydeder.
---

# ADR-0012 - Haftalık Plan Local Date Semantiği

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Faz 5 ile Ohhike aktivite kayıtlarının yanına haftalık plan maddeleri ekledi. Plan maddeleri bir instant değil, kullanıcının niyet ettiği yerel gün üzerinde yaşar. Bu yüzden activity zaman semantiğinden farklı olarak plan item günleri `YYYY-MM-DD` local date ile saklanmalıdır.

## Karar

- Haftalar Pazartesi başlayan local-date aralıklarıdır. `week_start` daima Pazartesi `YYYY-MM-DD` olmalıdır.
- `weekly_plans` satırı `(user_id, week_start)` unique constraint taşır. Plan item oluşturma, ilgili haftayı idempotent biçimde oluşturur.
- `plan_items.local_date`, bağlı haftanın 7 günlük aralığında olmalıdır. SQLite cross-row check yapamadığı için bu kural service katmanında doğrulanır.
- Plan item completion anı `completed_at` alanında UTC instant olarak saklanır; null değer tamamlanmamış anlamına gelir.
- Move mutation yalnız aynı hafta içindeki hedef güne izin verir; madde kimliği korunur ve yeni gün içinde sona eklenir.
- Repository sorguları user ownership üzerinden çalışır; başka kullanıcıya ait plan item okuma/silme/güncelleme `404 PLAN_ITEM_NOT_FOUND` davranışıyla izole edilir.
- `GET /api/v1/today?date=...` Today v2 response'unda aynı günün `planItems` listesini activity verisiyle birlikte döndürür.

## Sonuçlar

- Haftam ve Bugün aynı completion state'ini gösterir.
- Timezone değişse bile plan item kullanıcının seçtiği local date üzerinde kalır.
- Week read boş hafta için tablo satırı gerektirmez; UI gerçek boş state'i server response'u ile alır.
- Haftalar arası taşıma MVP dışında kalır; ihtiyaç doğarsa ayrı açık mutation ile tasarlanmalıdır.

## Alternatifler

- Plan item tarihini UTC instant saklamak: aktiviteler için doğru, niyet/planning için gereksiz timezone karmaşası yaratır.
- Hafta satırını önceden oluşturmak: boş hafta state'i için gereksiz yazma üretir.
- Move'un haftalar arası çalışması: güçlüdür, fakat Faz 5 kabulünde istenen günler arası taşıma için fazla geniş davranıştır.

## İlişkili kaynaklar

- [[30 Sistem/Veri Modeli Taslağı|Veri Modeli Taslağı]]
- [[30 Sistem/API Tasarım Sözleşmesi|API Tasarım Sözleşmesi]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
- [[40 Durum/Web App Durumu|Web App Durumu]]
