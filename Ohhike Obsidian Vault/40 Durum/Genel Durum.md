---
id: durum-genel
baslik: Genel Durum
tip: durum
durum: aktif
alan: genel
guncellenme: 2026-12-31
ozet: Ohhike reposunun bütün ayakları için en üst düzey canlı resmi ve sıradaki kapıyı verir.
---

# Genel Durum

## Şu an

- 2026-12-31: repo daily klasör düzenine geçti ([[70 Kararlar/ADR-0018 - Daily Klasör Düzeni|ADR-0018]]) ve ürün kapalı, mobil öncelikli modele çevrildi ([[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]]). [[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]] Faz 1 ve Faz 2 uygulandı.
- `pnpm` workspace ve Turborepo görev iskeleti tanımlandı.
- Dört uygulama alanı ile ortak paket sınırları oluşturuldu.
- Tasarım renkleri `src-mobile/packages/design-tokens` altında CSS ve JSON kaynaklarına dönüştürüldü.
- Kaynak marka görselleri kökteki `assets/` altında korunuyor.
- Obsidian Vault, otomatik Harita ve lint/index kontrolleri kuruldu.
- PRD, ayrıntılı MVP kapsamı, kullanıcı akışları ve başarı metrikleri planlandı.
- Modüler monolit sistem, API, veri, self-host operasyon ve güvenlik tasarımları belgelendi.
- Shadow kullanmayan light/dark design system; tipografi, layout, bileşen ve erişilebilirlik kuralları tokenlara işlendi.
- Faz 0 teknoloji kararları tamamlandı: Vite/React Router istemci mimarisi, Drizzle + better-sqlite3 ve Zod contract/gerçek servisli test stratejisi ADR'lere işlendi.
- Faz 1 web runtime ve responsive uygulama kabuğu çalışıyor; tema, route'lar, ortak UI primitive'leri, error/404 ve 8 otomatik test mevcut.
- Faz 2 tamamlandı: Express foundation, gerçek SQLite/Drizzle migration, güvenlik/log/error katmanı ve system endpoint'leri çalışıyor.
- Web gerçek API health/readiness/compatibility contract'ını okuyup ayrı runtime state'leri gösteriyor; network mock'u yok.
- Header ve içerik geniş ekran container'ı 1536px; mevcut tablet/mobil kırılımları korunuyor.
- Faz 3 tamamlandı: Better Auth + Drizzle schema, gerçek email/parola oturumu, `/me`, preference başlangıcı, login/signup/protected route/logout ve iki kullanıcılı test tabanı çalışıyor.
- Auth akışında mock servis veya sahte session yok; web adapter smoke testi gerçek Express ve geçici SQLite kullanıyor.
- Faz 4 tamamlandı: Activity contract, SQLite migration/constraint, CRUD endpoint'leri, Today v1 ve web Bugün/Kayıtlar arayüzleri gerçek servis ve gerçek SQLite ile çalışıyor.
- Activity akışında create/edit/delete refresh sonrası kalıcı; iki kullanıcı sahipliği ve DST yerel gün davranışı integration testli.
- Faz 5 tamamlandı: Week/PlanItem contract, planning migration/constraint, haftalık plan endpoint'leri, Today v2 ve web Haftam/Bugün plan arayüzleri gerçek servis ve gerçek SQLite ile çalışıyor.
- Planning akışında create/edit/delete, complete/reopen, aynı hafta içinde move, Today yansıması ve iki kullanıcı sahipliği integration testli.
- Faz 6 tamamlandı: Nutrition contract, `0004` migration/constraint, sahiplik korumalı CRUD, Today v3 ve web beslenme arayüzü gerçek servis ve gerçek SQLite ile çalışıyor.
- Eksik kalori verisi sıfır sayılmıyor; bilinen toplam, eksik kayıt sayısı ve boş durum contract ile açık taşınıyor.
- Faz 7 kod ve otomatik kabul kapıları tamamlandı: gerçek preference endpoint/ayarlar ekranı, tema-timezone kalıcılığı, offline/session/retry politikası ve route-level bundle ayrımı çalışıyor.
- API schema readiness, production rate limit, online backup, temiz hedef restore, query/busy testleri ve sıfır bilinen dependency açığıyla harden edildi.
- Temiz migration → auth → preference → activity → plan → nutrition → API restart akışı gerçek Express ve SQLite üzerinde kalıcılık testiyle geçiyor.
- API, Web ve Landing için non-root production OCI image'ları; migration sıralı Docker Compose, internal API gateway, localhost bind ve kalıcı SQLite volume çalışıyor.
- `pnpm deploy:smoke`, gerçek container'larda temiz migration, readiness, signup/session, activity yazımı, restart kalıcılığı ve backup/restore akışını birlikte doğruluyor.
- GitHub Actions yalnız elle başlatılır; kontroller yerelde çalışır. Public image yayını yoktur.
- Türkçe/İngilizce README, dağıtım rehberi, güvenlik notu, changelog ve sürüm kontrol listesi repo içindedir.
- P0 gereksinim kanıtları [[30 Sistem/P0 İzlenebilirlik Matrisi|P0 İzlenebilirlik Matrisi]] notunda birleştirildi.

## Sıradaki teslimat kapısı

[[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]] Faz 3: React Native uygulamasının temeli.

## Riskler ve açıklıklar

- `pnpm deploy:smoke` klasör taşımasından sonra henüz çalıştırılmadı; container sonuçları eski düzene aittir. Yeni düzende yalnız `docker compose config` doğrulandı. İlk deploy'dan önce çalıştırılmalıdır.
- Landing runtime ve production nginx image yaklaşımı çalışıyor.
- Mobil uygulama henüz kurulmadı; ücretli özellikler ve fiyat Faz 5'ten önce kararlaştırılmalıdır.
- SQLite/Drizzle migration, schema readiness, backup ve temiz hedef restore çalışıyor; otomatik retention MVP sonrasıdır.
- Faz 1–7 responsive/konsol/200% zoom QA'sı bağlı tarayıcıyla manuel kabul bekliyor.
- Hesap silme, parola sıfırlama ve e-posta doğrulama henüz yok; mağaza yayınından önce gereklidir.
