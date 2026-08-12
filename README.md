<p align="center">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="./assets/logo/logoWtextWhite-web.png">
    <source media="(prefers-color-scheme: light)" srcset="./assets/logo/logoWtext-web.png">
    <img src="./assets/logo/logoWtext-web.png" alt="Ohhike" width="280">
  </picture>
</p>

<p align="center">
  <strong>Türkçe</strong> · <a href="./README.en.md">English</a>
</p>

<p align="center">
  Yazılımcılar için self-host edilebilir hareket, spor ve beslenme takibi.
</p>

Ohhike; uzun süre ekran başında çalışan insanların günlük hareketlerini, antrenmanlarını, öğünlerini ve haftalık planlarını sade bir arayüzde takip etmesi için geliştiriliyor. Veriler, instance sahibinin yönettiği SQLite veritabanında kalır.

> Ohhike tıbbi teşhis, tedavi, diyet reçetesi veya sağlık skoru üretmez. Kişisel kayıt ve planlama aracıdır.

## Neden Ohhike?

- **Yazılımcılar için tasarlandı:** Kayıt süresini kısa tutar; seni uygulamada değil, harekette tutmayı amaçlar.
- **Self-host önceliklidir:** Kullanıcı, aktivite, plan ve beslenme kayıtlarını kendi instance'ında saklarsın.
- **Gerçek servislerle çalışır:** Web istemcisi mock servis veya sahte domain verisi kullanmadan Express API'ye bağlanır.
- **Sade ve yargılamayan bir dil kullanır:** Boş günleri başarısızlık olarak etiketlemez; küçük adımlarla yeniden başlamayı destekler.

## MVP'de neler var?

- Better Auth tabanlı kayıt, giriş, oturum ve çıkış akışları
- Light, dark ve system tema desteği ile IANA saat dilimi tercihleri
- Yürüyüş, koşu, fitness, futbol, basketbol ve özel spor kayıtları
- Günlük aktivite, plan ve beslenme özeti
- Pazartesi–Pazar haftalık planlama, tamamlama ve günler arasında taşıma
- Türkçe besin kataloğunda arama, gramajdan sunucu taraflı kalori hesaplama ve öğün takibi
- SQLite migration, readiness, online backup ve güvenli restore komutları
- Responsive Web App ve bağımsız Landing Page

## Güncel durum

Web ve API MVP çekirdeği gerçek SQLite servisiyle çalışıyor. Landing page hazır. React Native mobile uygulama yol haritasında; henüz indirilebilir veya yayınlanmış değildir.

Yayınlanabilir OCI image tanımları ve Docker Compose paketi hazırdır; migration, readiness, auth, veri kalıcılığı, backup ve restore akışları gerçek container smoke testiyle doğrulanır.

## Teknoloji yığını

| Alan     | Teknolojiler                                                       |
| -------- | ------------------------------------------------------------------ |
| Web App  | React 19, Vite, React Router, TanStack Query, React Hook Form, Zod |
| Landing  | React 19, Vite, TypeScript, ortak design token ve UI paketleri     |
| API      | Express 5, Better Auth, Drizzle ORM, better-sqlite3, Zod           |
| Veri     | SQLite, versiyonlanan SQL migration'ları, FTS besin kataloğu       |
| Monorepo | pnpm workspace, Turborepo, TypeScript, ESLint, Vitest              |
| Mobile   | React Native — planlandı, runtime henüz kurulmadı                  |

## Hızlı başlangıç

Gereksinimler:

- Node.js 22 veya üzeri
- pnpm 10 veya üzeri; repo `pnpm@11.5.1` kullanır

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm dev
```

Servisler varsayılan olarak şu adreslerde açılır:

| Servis  | Adres                   |
| ------- | ----------------------- |
| Landing | `http://127.0.0.1:5174` |
| Web App | `http://127.0.0.1:5173` |
| API     | `http://127.0.0.1:3001` |

İlk hesabını Web App içindeki `/auth/sign-up` ekranından oluşturabilirsin. Local geliştirme varsayılanları `.env.example` içinde belgelenir; gerçek secret değerleri commit edilmez.

### Uygulamaları ayrı çalıştırma

```bash
pnpm dev:api
pnpm dev:web
pnpm dev:landing
```

### Veritabanı operasyonları

```bash
pnpm db:migrate
pnpm db:backup
pnpm db:restore /path/backup.sqlite /path/new-database.sqlite
```

Restore komutu mevcut hedef veritabanını ezmez. Ayrıntılı operasyon sırası için [SQLite Yedekleme ve Geri Yükleme Rehberi](Ohhike%20Obsidian%20Vault/50%20Rehberler/Rehber%20-%20SQLite%20Yedekleme%20ve%20Geri%20Yükleme.md) kullanılmalıdır.

## Self-host kurulumu

Docker Compose paketi API, Web App ve Landing image'larını; migration kapısını, healthcheck'leri ve kalıcı SQLite volume'unu birlikte kurar:

```bash
pnpm selfhost:init
# Production için .env.selfhost içindeki origin değerlerini HTTPS adreslerinle güncelle.
pnpm selfhost:build
pnpm selfhost:up
```

Temiz kurulum, auth, veri kalıcılığı, backup ve restore zincirini geçici bir instance üzerinde doğrulamak için:

```bash
pnpm selfhost:smoke
```

Production topolojisi, reverse proxy, upgrade ve recovery adımları için [Self-host Rehberi](docs/SELF_HOSTING.md) kaynak alınmalıdır.

## Geliştirme komutları

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm test:api
pnpm test:web
pnpm test:landing
pnpm test:integration
pnpm build
```

## Monorepo yapısı

```text
apps/
  landing/       Pazarlama ve ürün tanıtım sitesi
  web/           Giriş yapılan ana web uygulaması
  mobile/        React Native uygulama alanı — planlandı
  api/           Express API ve SQLite veri katmanı
packages/
  design-tokens/ Ortak renk, radius, spacing ve motion token'ları
  ui/            Ortak web UI bileşenleri
  contracts/     İstemci-sunucu tipleri ve doğrulama şemaları
  config/        Paylaşılan çalışma zamanı yapılandırması
tooling/          Ortak ESLint ve TypeScript ayarları
assets/           Logo, panda maskot ve arka plan kaynakları
Ohhike Obsidian Vault/
                  Projenin ürün, sistem ve karar hafızası
```

## Proje hafızası: Obsidian Vault

Kod çalışan davranışın kaynağıdır; Vault ise neyin neden yapıldığını, alanların güncel durumunu ve sıradaki işleri tutar. Her işe [Vault Haritası](Ohhike%20Obsidian%20Vault/Harita.md) üzerinden başlanır.

```text
İş / soru
  → Harita.md ile doğru notu bul
  → ilgili Durum / Rehber / ADR notunu oku
  → koda bak
  → yapısal değişiklikte Vault'u aynı turda güncelle
  → Vault kontrolünü çalıştır
```

```bash
pnpm vault:index
pnpm vault:check
```

Detaylı çalışma sözleşmesi için [AGENTS.md](AGENTS.md) dosyasına bakabilirsin.

Güvenlik açığı bildirim süreci ve operatör sorumlulukları [SECURITY.md](SECURITY.md) içinde belgelenir.

## Temel belgeler

- [PRD — Ohhike MVP](Ohhike%20Obsidian%20Vault/10%20Ürün/PRD%20-%20Ohhike%20MVP.md)
- [MVP Kapsamı](Ohhike%20Obsidian%20Vault/10%20Ürün/MVP%20Kapsamı.md)
- [Sistem Tasarımı — MVP Mimarisi](Ohhike%20Obsidian%20Vault/30%20Sistem/Sistem%20Tasarımı%20-%20MVP%20Mimarisi.md)
- [Design System — Genel Bakış](Ohhike%20Obsidian%20Vault/20%20Tasarım/Design%20System%20-%20Genel%20Bakış.md)
- [Landing Page Geliştirme Planı](Ohhike%20Obsidian%20Vault/60%20Planlar/Plan%20-%20Landing%20Page%20Geliştirme.md)
- [MVP Yol Haritası](Ohhike%20Obsidian%20Vault/60%20Planlar/Plan%20-%20MVP%20Yol%20Haritası.md)
