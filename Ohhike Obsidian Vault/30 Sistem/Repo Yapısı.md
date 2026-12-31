---
id: sistem-repo-yapisi
baslik: Repo Yapısı
tip: sistem
durum: aktif
alan: sistem
guncellenme: 2026-12-31
ozet: Monorepo dizinlerinin sahipliğini ve bağımlılık yönlerini tanımlar.
---

# Repo Yapısı

> Düzenin kararı: [[70 Kararlar/ADR-0018 - Daily Klasör Düzeni|ADR-0018]].

| Yol | Sorumluluk |
| --- | --- |
| `src-backend` | Express API, auth ve SQLite erişimi. |
| `src-backend/catalog` | API'nin beslenme kataloğu kaynağı. |
| `src-mobile/apps/mobile` | React Native uygulaması. |
| `src-mobile/apps/web` | React ürün istemcisi. |
| `src-mobile/packages/design-tokens` | Platformlar arası semantik tasarım değerleri. |
| `src-mobile/packages/ui` | Site ve web için ortak React UI. |
| `src-mobile/packages/contracts` | API istek, yanıt ve doğrulama sözleşmeleri. |
| `src-mobile/packages/config` | Güvenli ortak runtime yapılandırması. |
| `src-website/apps/site` | React tanıtım sitesi. |
| `deploy` | Kendi ortamımızın image, nginx ve Compose tanımları. |
| `tests` | Web ve API entegrasyon testleri. |
| `tooling` | TypeScript, lint, test ve biçimlendirme ayarları. |
| `assets` | Marka kaynak görselleri. |
| `scripts` | Repo ve Vault otomasyonları. |
| `Ohhike Obsidian Vault` | Projenin kaynak hafızası. |

## Bağımlılık yönü

- Uygulamalar paketlere bağımlı olabilir; paketler uygulamalara bağımlı olamaz.
- `ui`, `design-tokens` kullanabilir; `design-tokens`, UI veya uygulama kodu kullanmaz.
- `contracts`, framework bağımsız kalır ve sunucu sırrı içermez.
- Uygulamalar birbirinin kaynak dosyalarını doğrudan import etmez.
- Marka kaynakları ilk aşamada kökte kalır; dağıtıma uygun optimizasyon uygulama build sürecinin sorumluluğudur.

Yeni workspace ekleme adımları [[50 Rehberler/Rehber - Workspace Ekleme|Rehber - Workspace Ekleme]] notundadır.
