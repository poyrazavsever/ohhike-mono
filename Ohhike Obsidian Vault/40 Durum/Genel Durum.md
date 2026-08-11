---
id: durum-genel
baslik: Genel Durum
tip: durum
durum: aktif
alan: genel
guncellenme: 2026-08-11
ozet: Ohhike reposunun bütün ayakları için en üst düzey canlı resmi ve sıradaki kapıyı verir.
---

# Genel Durum

## Şu an

- `pnpm` workspace ve Turborepo görev iskeleti tanımlandı.
- Dört uygulama alanı ile ortak paket sınırları oluşturuldu.
- Tasarım renkleri `packages/design-tokens` altında CSS ve JSON kaynaklarına dönüştürüldü.
- Kaynak marka görselleri kökteki `assets/` altında korunuyor.
- Obsidian Vault, otomatik Harita ve lint/index kontrolleri kuruldu.
- PRD, ayrıntılı MVP kapsamı, kullanıcı akışları ve başarı metrikleri planlandı.
- Modüler monolit sistem, API, veri, self-host operasyon ve güvenlik tasarımları belgelendi.
- Shadow kullanmayan light/dark design system; tipografi, layout, bileşen ve erişilebilirlik kuralları tokenlara işlendi.
- Hiçbir uygulamanın runtime bağımlılıkları veya çalışan ekran/API kodu henüz kurulmadı.

## Sıradaki teslimat kapısı

[[60 Planlar/Plan - Temel Uygulama Kurulumu|Plan - Temel Uygulama Kurulumu]] kapsamında framework seçimlerini kesinleştirmek, her uygulamayı çalışır hale getirmek ve ortak kalite kapılarını kurmak.

## Riskler ve açıklıklar

- Web/landing için React framework ve routing yaklaşımı seçilmedi.
- Mobile için Expo ile bare React Native arasında karar verilmedi.
- SQLite migration/query katmanı seçilmedi.
- Self-host dağıtım formatı henüz tasarlanmadı.
