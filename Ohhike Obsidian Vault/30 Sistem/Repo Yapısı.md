---
id: sistem-repo-yapisi
baslik: Repo Yapısı
tip: sistem
durum: aktif
alan: sistem
guncellenme: 2026-08-11
ozet: Monorepo dizinlerinin sahipliğini ve bağımlılık yönlerini tanımlar.
---

# Repo Yapısı

| Yol | Sorumluluk |
| --- | --- |
| `apps/landing` | React landing uygulaması. |
| `apps/web` | React ürün istemcisi. |
| `apps/mobile` | React Native istemci. |
| `apps/api` | Express API, auth ve SQLite erişimi. |
| `apps/api/catalog` | API'nin beslenme katalog kaynakları ve ileride üretilecek import girdileri. |
| `packages/design-tokens` | Platformlar arası semantik tasarım değerleri. |
| `packages/ui` | Landing ve web için ortak React UI. |
| `packages/contracts` | API istek, yanıt ve doğrulama sözleşmeleri. |
| `packages/config` | Güvenli ortak runtime yapılandırması. |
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
