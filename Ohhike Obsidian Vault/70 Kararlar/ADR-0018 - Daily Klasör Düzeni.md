---
id: adr-0018-daily-klasor-duzeni
baslik: ADR-0018 - Daily Klasör Düzeni
tip: karar
durum: aktif
alan: sistem
guncellenme: 2026-12-31
ozet: Repoyu daily gibi src-* köklerine ayırır; Express, SQLite ve React kodunu yeniden yazmadan taşır.
---

# ADR-0018 - Daily Klasör Düzeni

## Durum

Kabul edildi — 2026-12-31. [[70 Kararlar/ADR-0001 - Monorepo ve Paket Yöneticisi|ADR-0001]] içindeki `apps/` ve `packages/` dizin düzeninin yerini alır; pnpm ve Turborepo kararı geçerlidir.

## Bağlam

Ürün sahibi iki projede aynı repo düzeniyle çalışmak istiyor. Daily'de backend, mobil, site ve deploy ayrı köklerdir. Teknoloji yığınının da .NET, Angular ve Astro'ya çevrilmesi seçeneği sunuldu; ürün sahibi yalnız klasör düzenini seçti.

## Karar

| Yeni yol | Eski yol |
| --- | --- |
| `src-backend` | `apps/api` |
| `src-mobile/apps/mobile` | `apps/mobile` |
| `src-mobile/apps/web` | `apps/web` |
| `src-mobile/packages/*` | `packages/*` |
| `src-website/apps/site` | `apps/landing` |
| `deploy` | `docker`, `compose.yml`, `docs` |

- Express, SQLite, Better Auth ve React korunur.
- Paket adları (`@ohhike/api`, `@ohhike/landing` ve diğerleri) değişmez.
- `tooling`, `tests`, `assets`, `scripts` ve Vault kökte kalır.

## Sonuçlar

- Mobil uygulama ile web istemcisi, paylaştıkları sözleşme ve tasarım paketleriyle aynı kökte durur.
- Daily'den farklı olarak tek kök `pnpm-workspace.yaml` ve tek lockfile vardır: bütün kökler TypeScript'tir ve `@ohhike/contracts` paketini paylaşır.
- `src-admin-client` açılmaz; ayrı bir yönetim uygulaması ihtiyacı doğarsa yeni ADR gerekir.

## Alternatifler

- Daily yığınının tamamı: çalışan yaklaşık 12 bin satır kodun yeniden yazılmasını gerektirir.
- Kök başına ayrı lockfile: ortak sözleşme paketinin sürümlenip yayınlanmasını gerektirir.
