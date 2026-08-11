![Ohhike Logo](/assets/logo/logoIcon.png)

# Ohhike

Ohhike; yazılımcıların günlük hareket, egzersiz, beslenme ve haftalık planlarını tek yerde takip edebildiği, self-host edilebilir bir sağlık uygulamasıdır.

Bu depo şu anda **temel monorepo ve proje hafızası iskeletini** içerir. Uygulama çalışma zamanları sonraki geliştirme adımlarında kurulacaktır.

## Monorepo

```text
apps/
  landing/       Pazarlama ve ürün tanıtım sitesi
  web/           Giriş yapılabilen web uygulaması
  mobile/        React Native mobil uygulaması
  api/           Express.js API ve SQLite veri katmanı
packages/
  design-tokens/ Ortak renk, radius ve temel görsel token'lar
  ui/            Web için ortak UI bileşenleri
  contracts/     İstemci-sunucu tipleri ve doğrulama şemaları
  config/        Paylaşılan çalışma zamanı yapılandırması
tooling/          Ortak lint ve TypeScript ayarlarının yeri
assets/           Markanın kaynak logo, maskot ve arka plan görselleri
Ohhike Obsidian Vault/
                  Projenin kaynak hafızası
```

## Vault akışı

Her işte önce [`Ohhike Obsidian Vault/Harita.md`](Ohhike%20Obsidian%20Vault/Harita.md) açılır. İlgili canlı durum, rehber ve ADR okunur; yapısal değişiklik aynı turda Vault'a işlenir.

```bash
pnpm vault:index   # Harita.md dosyasını notlardan yeniden üretir
pnpm vault:lint    # Metadata, kimlik ve Obsidian bağlantılarını doğrular
pnpm vault:check   # Harita güncelliği + lint kontrolü
```

Detaylı çalışma sözleşmesi için [`AGENTS.md`](AGENTS.md) ve Vault içindeki `Rehber - Vault Kullanımı` notuna bakın.

## Temel ürün belgeleri

- [PRD - Ohhike MVP](Ohhike%20Obsidian%20Vault/10%20Ürün/PRD%20-%20Ohhike%20MVP.md)
- [MVP Kapsamı](Ohhike%20Obsidian%20Vault/10%20Ürün/MVP%20Kapsamı.md)
- [Sistem Tasarımı - MVP Mimarisi](Ohhike%20Obsidian%20Vault/30%20Sistem/Sistem%20Tasarımı%20-%20MVP%20Mimarisi.md)
- [Design System - Genel Bakış](Ohhike%20Obsidian%20Vault/20%20Tasarım/Design%20System%20-%20Genel%20Bakış.md)
- [Plan - MVP Yol Haritası](Ohhike%20Obsidian%20Vault/60%20Planlar/Plan%20-%20MVP%20Yol%20Haritası.md)
