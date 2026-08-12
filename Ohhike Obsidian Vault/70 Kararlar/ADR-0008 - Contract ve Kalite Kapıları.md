---
id: adr-0008-contract-kalite
baslik: ADR-0008 - Contract ve Kalite Kapıları
tip: karar
durum: aktif
alan: sistem
guncellenme: 2026-08-11
ozet: Runtime API contract kaynağını, TypeScript sınırlarını ve gerçek servisli test piramidini kaydeder.
---

# ADR-0008 - Contract ve Kalite Kapıları

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Web ile API küçük dikey dilimlerde paralel ilerlerken yalnız TypeScript interface paylaşmak runtime'da bozuk JSON'u yakalamaz. Network mock'u kullanmak da iki tarafı aynı yanlış varsayımla yeşil gösterebilir. Repo kalite görevleri her workspace'te aynı anlamı taşımalıdır.

## Karar

- API request, response ve hata zarflarının runtime kaynağı `@ohhike/contracts` içindeki Zod şemalarıdır.
- API girişte şemayı parse eder; web dış cevabı aynı şemayla doğrular. TypeScript tipleri şemadan infer edilir.
- `@ohhike/contracts` domain davranışı, DB modeli veya UI metni içermez.
- Kök kalite kapıları `pnpm typecheck`, `pnpm lint`, `pnpm test` ve `pnpm build` görevleridir. Vault doğrulaması lint kapısına dahildir.
- Saf domain ve UI davranışı unit/component testlerinde çalışır. HTTP ve persistence doğrulaması gerçek Express app + gerçek geçici SQLite ile yapılır.
- MSW, mock server, network stub, sahte başarılı response veya domain fixture'ı kullanılmaz. Gerçek test kaydı public API/auth akışından oluşturulur.
- TypeScript katı config'i `tooling/typescript` altında paylaşılır. Web DOM, API Node profili kullanır; secret import yönüyle web'e ulaşamaz.
- `.env.example` isimleri belgeleyebilir fakat secret içermez. Yalnız `VITE_` değerleri public kabul edilir; diğerleri server-only'dir.

## Sonuçlar

- Contract uyuşmazlığı tip kontrolüne ek olarak runtime'da görünür.
- Entegrasyon testleri daha yavaştır fakat gerçek router, middleware ve DB davranışını sınar.
- Her yeni endpoint, contract ve gerçek integration testi olmadan tamamlanmış sayılmaz.
- Test fixture kolaylığı için üretim dışı gizli endpoint açılmaz.

## Alternatifler

- Yalnız OpenAPI codegen: güçlü sözleşme sunar; başlangıçta generator ve artifact senkronizasyonu ekler. API büyürse yeniden değerlendirilebilir.
- Yalnız TypeScript tipleri: runtime güvence sağlamaz.
- Mock service worker: web'i API'den öne çıkarır fakat projenin gerçek veri ve dikey dilim ilkesine aykırıdır.

## İlişkili kaynaklar

- [[30 Sistem/API Tasarım Sözleşmesi|API Tasarım Sözleşmesi]]
- [[60 Planlar/Görevler - Web ve API MVP Backlog|Web/API Backlog]]
