---
id: durum-dokumantasyon
baslik: Dokümantasyon Durumu
tip: durum
durum: aktif
alan: genel
guncellenme: 2026-08-11
ozet: Ürün, sistem ve design system belgelerinin güncel kapsamını ve uygulamayla senkronizasyon sorumluluğunu tutar.
---

# Dokümantasyon Durumu

## Hazır kaynaklar

### Ürün

- Ürün vizyonu ve alan sözlüğü.
- Ana [[10 Ürün/PRD - Ohhike MVP|PRD]].
- P0/P1/P2 ayrımlı [[10 Ürün/MVP Kapsamı|MVP Kapsamı]].
- Kritik kullanıcı akışları ve başarı metrikleri.
- Faz/çıkış kapılı MVP yol haritası.
- Web shell → API foundation → gerçek servisli feature dilimleri için atomik Web/API backlog ve yürütme planı.

### Sistem

- MVP container ve modüler monolit mimarisi.
- API sözleşme yaklaşımı ve aday endpoint haritası.
- Veri modeli, constraint/index ve zaman politikası.
- Self-host volume, health, backup, restore ve upgrade tasarımı.
- Güvenlik/gizlilik modeli ve release kapısı.

### Tasarım

- Referans görselden türetilen stil yönü ve kopyalanmayacak noktalar.
- Light/dark semantik palet ve platform bağımsız tokenlar.
- Manrope temelli tipografi, 4px spacing ve responsive shell.
- MVP component anatomileri ve state'leri.
- Tema, erişilebilirlik, motion ve içerik dili kabul kuralları.

## Henüz olmayan

- Çalışan uygulamaya dayalı ekran spesifikasyonları ve gerçek screenshotlar.
- Uygulanmış endpoint/OpenAPI referansı.
- Kesin environment variable listesi.
- Kurulum, backup ve restore komutlarının çalışan rehberleri.
- Framework/migration/auth spike kararları.

Bu içerikler kod uygulanmadan “tamamlandı” kabul edilmez. İlgili fazda canlı durum ve rehber notları gerçek komut/davranışla güncellenir.

## Senkronizasyon kuralı

PRD requirement veya mimari karar değiştiğinde etkilenen MVP kapsamı, plan, ADR ve design system bağlantıları aynı turda gözden geçirilir. Harita elle güncellenmez.
