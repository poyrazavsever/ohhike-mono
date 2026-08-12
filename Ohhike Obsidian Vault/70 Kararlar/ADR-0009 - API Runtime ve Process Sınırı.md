---
id: adr-0009-api-runtime
baslik: ADR-0009 - API Runtime ve Process Sınırı
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-11
ozet: Express API'nin ESM TypeScript runtime, app factory, process entry ve Better Auth route sırası kararını kaydeder.
---

# ADR-0009 - API Runtime ve Process Sınırı

## Durum

Kabul edildi — 2026-08-11

## Bağlam

API'nin geliştirme runner'ı, production artifact'i ve test giriş noktası bootstrap sırasında ayrılmazsa integration testleri port açmaya veya process sinyallerini taklit etmeye zorlanır. Better Auth'ın Express entegrasyonu da ham request body erişimi ve route sırası konusunda açık bir sınır ister.

## Karar

- API Express 5, TypeScript 6 ve native ESM (`type: module`) kullanacaktır.
- `src/app.ts` side-effect içermeyen app factory export eder. DB/env bağımlılıkları factory'ye açıkça verilir; testler buradan port açmadan gerçek HTTP app'i çağırır.
- `src/server.ts` yalnız env yükleme, kaynak oluşturma, `listen` ve process signal/graceful shutdown sorumluluğunu taşır.
- Geliştirme komutu `tsx watch src/server.ts`, build komutu ayrı build tsconfig'iyle `tsc`, production komutu `node dist/server.js` olacaktır. Bu scriptler Faz 2 runtime dosyalarıyla birlikte etkinleştirilir; Faz 0'da varmış gibi çalışan boş server script'i eklenmez.
- Better Auth catch-all route'u auth handler ile `express.json()` middleware'inden önce mount edilir. Auth dışı JSON route'ları body limitli parser kullanır.
- API route'ları `/api/v1` altında, auth handler'ı kendi `/api/auth` alanında tutulur. Health/readiness route'ları auth gerektirmez.
- Runtime env Zod ile startup'ta doğrulanır; eksik secret veya hatalı origin durumunda process port açmadan kapanır.

## Sonuçlar

- Integration testleri gerçek middleware zincirini process lifecycle'dan bağımsız çağırabilir.
- Production yalnız derlenmiş JavaScript çalıştırır; `tsx` production bağımlılığı değildir.
- Better Auth body tüketimi ile Express JSON parser çakışmaz.
- Faz 2'de script isimleri bu kararla birebir uygulanmalı; değişiklik yeni ADR veya bu kararın supersede edilmesini gerektirir.

## Alternatifler

- Development ve production'da doğrudan `tsx`: kurulumu basittir fakat production artifact ve startup hatalarını build kapısından kaçırabilir.
- CommonJS: ekosistemde çalışır; Better Auth ve modern paketlerin ESM yönüyle gereksiz interop katmanı oluşturur.
- App ve listen'i tek dosyada tutmak: ilk gün kısa, gerçek integration test ve graceful shutdown için kırılgandır.

## İlişkili kaynaklar

- [[30 Sistem/API Tasarım Sözleşmesi|API Tasarım Sözleşmesi]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
- [[60 Planlar/Plan - Web ve API Paralel Geliştirme|Web/API Paralel Geliştirme Planı]]
