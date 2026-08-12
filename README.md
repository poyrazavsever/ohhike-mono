![Ohhike Logo](/assets/logo/logoIcon.png)

# Ohhike

Ohhike; yazılımcıların günlük hareket, egzersiz, beslenme ve haftalık planlarını tek yerde takip edebildiği, self-host edilebilir bir sağlık uygulamasıdır.

Depoda Faz 7'ye kadar tamamlanmış web + API MVP çekirdeği bulunur. Auth, preferences, activity, haftalık plan, beslenme ve Today akışları gerçek Express + SQLite servisiyle çalışır; ürün ekranlarında mock servis veya sahte domain verisi yoktur.

## Hızlı başlangıç

Node.js 22+ ve pnpm 11 önerilir.

```bash
pnpm install
pnpm dev
```

Landing `http://127.0.0.1:5174`, Web uygulaması `http://127.0.0.1:5173`, API `http://127.0.0.1:3001` adresinde açılır. Yalnız landing üzerinde çalışmak için `pnpm dev:landing` kullanılabilir. API local geliştirmede migration'ı açık komutla çalıştırıp başlar. Kalite kapıları:

```bash
pnpm typecheck
pnpm lint
pnpm test:api
pnpm test:landing
pnpm test:web
pnpm test:integration
pnpm build:landing
pnpm build:web
```

İlk açılışta `/auth/sign-up` ekranından gerçek SQLite kullanıcısı oluşturulur. Kayıt politikası `SIGN_UP_ENABLED`, başlangıç saat dilimi `DEFAULT_TIMEZONE` ile yönetilir. Production'da `WEB_ORIGIN` ve güçlü bir `BETTER_AUTH_SECRET` zorunludur; API rate limit'i `RATE_LIMIT_MAX` ve `RATE_LIMIT_WINDOW_SECONDS` ile ayarlanır.

Production migration ve veri operasyonları örtük değildir:

```bash
pnpm db:migrate
pnpm db:backup
pnpm db:restore /path/backup.sqlite /path/new-database.sqlite
```

Restore mevcut hedefi ezmez. Ayrıntılı operasyon sırası Vault içindeki `Rehber - SQLite Yedekleme ve Geri Yükleme` notundadır.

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

Web/API geliştirme sırası ve gerçek veri kuralı için Vault içindeki `Plan - Web ve API Paralel Geliştirme` notu kaynak alınır.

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
