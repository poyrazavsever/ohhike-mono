# Changelog

Bu projedeki önemli değişiklikler bu dosyada tutulur. Sürümleme, `1.0` öncesinde SemVer yönünü izler; minor sürümler breaking değişiklik içerebilir ve release notlarında açıkça belirtilir.

## Unreleased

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

- Production secret/origin doğrulaması, Secure cookie, exact CORS, Helmet, rate limit ve request body içermeyen log politikası
