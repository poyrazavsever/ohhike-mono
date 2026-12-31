---
id: adr-0001-monorepo
baslik: ADR-0001 - Monorepo ve Paket Yöneticisi
tip: karar
durum: aktif
alan: sistem
guncellenme: 2026-12-31
ozet: Dört uygulama ve ortak paketlerin pnpm workspace ile tek repoda tutulması kararını kaydeder.
---

# ADR-0001 - Monorepo ve Paket Yöneticisi

> Dizin düzeni [[70 Kararlar/ADR-0018 - Daily Klasör Düzeni|ADR-0018]] ile değişti; pnpm ve Turborepo kararı geçerlidir.

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Landing, web, mobile ve backend ayrı çalışma zamanlarına sahip olsa da sözleşme, tasarım token'ı ve kalite ayarları paylaşacaktır. Ayrı depolar erken MVP aşamasında sürüm ve değişiklik koordinasyonunu gereksiz zorlaştırır.

## Karar

Ohhike tek Git deposunda `pnpm` workspace olarak yönetilecektir. Dağıtılabilir yüzeyler `apps/`, paylaşılabilir kod `packages/`, ortak araç ayarları `tooling/` altında yer alır. Görev orkestrasyonu Turborepo ile yapılır.

## Sonuçlar

- Tek değişiklikte API sözleşmesi ve istemciler birlikte güncellenebilir.
- Ortak dependency ve görev yönetimi kolaylaşır.
- CI, etkilenmiş paketleri seçerek zaman kazanabilir.
- Paket sınırlarını korumak için uygulamalar arası doğrudan import engellenmelidir.
- Tüm ürünlerin aynı anda yayınlanması zorunlu değildir; her app bağımsız deploy edilebilir kalmalıdır.

## Alternatifler

- Ayrı depolar: bağımsızlık güçlü, fakat MVP koordinasyon maliyeti yüksek.
- npm/yarn workspace: uygulanabilir, fakat proje için pnpm'in disk kullanımı ve workspace protokolü tercih edildi.
