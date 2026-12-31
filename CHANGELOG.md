# Changelog

Bu projedeki önemli değişiklikler bu dosyada tutulur. Sürümleme, `1.0` öncesinde SemVer yönünü izler; minor sürümler breaking değişiklik içerebilir ve release notlarında açıkça belirtilir.

## Unreleased

### Changed

- Repo `src-backend`, `src-mobile`, `src-website` ve `deploy` köklerine ayrıldı (ADR-0018)
- Ohhike kapalı ve mobil öncelikli ürüne çevrildi; self-host paketi ve public image yayını kaldırıldı (ADR-0019)
- Kayıt herkese açıldı; kullanıcı yönetimi ilk hesap yerine `OPERATOR_USER_IDS` listesine bağlandı
- CI yalnız elle başlatılıyor

### Added

- Express/SQLite API, Better Auth ve sahiplik korumalı activity, planning ve nutrition akışları
- Gerçek API'ye bağlı responsive Web App
- Türkçe besin kataloğu, FTS arama ve öğün snapshot modeli
- Light/dark/system destekli bağımsız Landing Page
- Migration, readiness, online backup ve temiz hedef restore araçları
- API, Web ve Landing OCI image tanımları ile Docker Compose self-host paketi
- Aynı-origin Web/API reverse proxy, kalıcı `/data` volume ve container healthcheck'leri
- Temiz Compose release smoke akışı

### Security

- Better Auth 1.7 ve düzeltilmiş dolaylı paketlerle `pnpm audit --prod` bulguları kapatıldı
- Production secret/origin doğrulaması, Secure cookie, exact CORS, Helmet, rate limit ve request body içermeyen log politikası
