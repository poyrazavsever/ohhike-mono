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
  Yazılımcılar için hareket, spor, beslenme ve haftalık plan uygulaması.
</p>

Ohhike, uzun süre ekran başında çalışan insanların hareketlerini, antrenmanlarını, haftalık planlarını ve beslenme kayıtlarını tek yerde tutması için geliştirildi. Kapalı kaynaklı ve mobil önceliklidir: web uygulaması bugün çalışıyor, iOS ve Android uygulaması sıradaki fazdır. Ödeme yalnız uygulama içi satın almayla alınacak. Yol haritası: [Kapalı Mobil Ürüne Geçiş](Ohhike%20Obsidian%20Vault/60%20Planlar/Plan%20-%20Kapalı%20Mobil%20Ürüne%20Geçiş.md).

Ohhike tıbbi teşhis, tedavi veya diyet reçetesi üretmez. Kişisel takip ve planlama aracıdır.

## Mimari

Ohhike, pnpm workspaces ve Turborepo ile yönetilen TypeScript monoreposudur. Kullanıcı yüzeyleri aynı domain sözleşmelerini ve tasarım dilini paylaşır; kalıcı veriye yalnızca API erişir.

```mermaid
flowchart LR
  Visitor[Ziyaretçi] --> Landing[Landing Page<br/>React + Vite]
  User[Kullanıcı] --> Web[Web App<br/>React + Vite]
  Mobile[Mobile Client<br/>React Native] -.-> API
  Web -->|same-origin /api| Gateway[nginx]
  Gateway --> API[Express API<br/>Modüler Monolit]
  API --> Auth[Better Auth]
  API --> Domains[Activity · Planning<br/>Nutrition · Today]
  Auth --> Data[(SQLite)]
  Domains --> Data
  Migrate[Migration Job] --> Data
```

### İstemci katmanı

- `src-mobile/apps/web`, oturum açılan ana uygulamadır. React Router sayfa sınırlarını, TanStack Query sunucu state'ini, React Hook Form form state'ini yönetir.
- `src-website/apps/site`, ürünü anlatan bağımsız statik uygulamadır; sağlık verisine veya ürün API'sine bağımlı değildir.
- `src-mobile/apps/mobile`, React Native istemcisinin platform sınırıdır. Web bileşenlerini değil, API sözleşmelerini ve semantik tasarım tokenlarını paylaşır.

### API ve domain katmanı

Backend, tek Express process'i içinde açık domain sınırları taşıyan modüler monolittir:

- `auth`: Better Auth adaptasyonu, session ve operatör yetkisi
- `activity`: hareket ve spor kayıtları
- `planning`: haftalık planlar ve plan maddeleri
- `nutrition`: besin kataloğu, öğün ve kalori hesaplama
- `today`: kullanıcının yerel günü için domain bileşim görünümü
- `system`: liveness, readiness ve istemci uyumluluğu

Modül ayrımı ayrı mikroservisler oluşturmak için değil; domain sahipliğini, veri bütünlüğünü ve test edilebilirliği korumak için kullanılır.

### Sözleşme ve paylaşılan paketler

- `@ohhike/contracts`, HTTP request/response yapılarını Zod şemalarıyla tanımlar. Aynı şemalar API sınırında doğrulama, istemcide response parsing ve TypeScript tipleri için kullanılır.
- `@ohhike/design-tokens`, light/dark renk, spacing, radius ve motion değerlerinin semantik kaynağıdır.
- `@ohhike/ui`, Web App ve Landing tarafından kullanılan erişilebilir React primitive'lerini taşır.
- `@ohhike/config`, secret içermeyen ortak yapılandırma sınırıdır.

## Veri ve kimlik modeli

SQLite, Ohhike'ın kalıcı veri kaynağıdır. `better-sqlite3` üzerindeki Drizzle ORM sorguları ve versiyonlanan SQL migration'ları ile yönetilir.

- Bütün kişisel domain sorguları doğrulanmış session'dan gelen `userId` ile sınırlanır.
- Kayıt herkese açıktır. Kullanıcı yönetimi yalnız sunucudaki `OPERATOR_USER_IDS` listesindeki hesaplara açılır.
- Session cookie'si HTTP-only, host-only ve `SameSite=Lax` politikasıyla tutulur; production ortamında HTTPS ve Secure cookie zorunludur.
- Zaman damgaları UTC, plan ve öğün günleri kullanıcının IANA saat dilimiyle yerel tarih olarak modellenir.
- Besin araması SQLite FTS5 kullanır. Öğün kalemleri katalog değişikliğinden etkilenmemesi için ad, emoji ve kalori değerlerini snapshot olarak saklar.

## Dağıtım topolojisi

Production paketi tek `deploy/compose.yml` içinden dört servis ve bir kalıcı volume çalıştırır:

```text
migrate  → versiyonlanan SQLite migration'larını uygular ve kapanır
api      → Express, Better Auth ve domain modüllerini çalıştırır
web      → statik Web App'i sunar, /api isteklerini internal API'ye iletir
landing  → bağımsız statik Landing Page'i sunar
volume   → /data altındaki SQLite verisini deploy'lar arasında korur
```

API public bir domain almaz. Tarayıcı `Web → /api → nginx → API` yolunu kullanır; böylece uygulama ve auth aynı origin altında kalır. Migration, API başlangıcından önce açık bir job olarak tamamlanır. Readiness kontrolü veritabanı ve şema sürümünü doğrular; online backup ve temiz hedefe restore operasyonları ayrı komutlardır.

Ayrıntılı kurulum: [Dağıtım rehberi](deploy/README.md).

## Teknoloji yığını

| Katman     | Teknolojiler                                                              |
| ---------- | ------------------------------------------------------------------------- |
| Web App    | React 19, TypeScript, Vite, React Router, TanStack Query, React Hook Form |
| Landing    | React 19, TypeScript, Vite                                                |
| Mobile     | React Native                                                              |
| API        | Node.js 22, Express 5, Better Auth, Zod                                   |
| Veri       | SQLite, better-sqlite3, Drizzle ORM, Drizzle Kit, FTS5                    |
| UI sistemi | Radix UI, Lucide, Manrope, semantik design tokenlar                       |
| Monorepo   | pnpm workspaces, Turborepo                                                |
| Kalite     | TypeScript, ESLint, Prettier, Vitest, Testing Library                     |
| Operasyon  | Docker, Docker Compose, nginx, GitHub Actions, Dokploy                    |

## Repository yapısı

```text
src-backend/            Express API, auth, domain modülleri ve SQLite erişimi
src-mobile/
  apps/mobile/          React Native uygulaması (Faz 3'te kurulacak)
  apps/web/             Oturum açılan React uygulaması
  packages/             contracts, design-tokens, ui, config
src-website/
  apps/site/            React tanıtım sitesi
deploy/                 Image, nginx ve Compose tanımları
tests/                  Web + API entegrasyon testleri
tooling/                TypeScript yapılandırması
assets/                 Marka ve maskot kaynakları
Ohhike Obsidian Vault/  Ürün, sistem, durum ve karar hafızası
```

## Yerel geliştirme

Gereksinimler: Node.js 22+ ve pnpm 10+.

```bash
corepack enable
pnpm install
cp .env.example .env
pnpm db:migrate
pnpm dev
```

Varsayılan adresler:

- Web App: `http://127.0.0.1:5173`
- Landing: `http://127.0.0.1:5174`
- API: `http://127.0.0.1:3001`

Temel kalite kapısı:

```bash
pnpm typecheck
pnpm lint
pnpm test
pnpm build
```

## Mimari dokümantasyon

Kod çalışan davranışın kaynağıdır. `Ohhike Obsidian Vault/`, sistemin neden bu şekilde kurulduğunu ADR'ler, alan durumları ve operasyon rehberleriyle kaydeder.

- [Sistem Genel Bakış](Ohhike%20Obsidian%20Vault/30%20Sistem/Sistem%20Genel%20Bakış.md)
- [Sistem Tasarımı](Ohhike%20Obsidian%20Vault/30%20Sistem/Sistem%20Tasarımı%20-%20MVP%20Mimarisi.md)
- [API Tasarım Sözleşmesi](Ohhike%20Obsidian%20Vault/30%20Sistem/API%20Tasarım%20Sözleşmesi.md)
- [Güvenlik ve Gizlilik Modeli](Ohhike%20Obsidian%20Vault/30%20Sistem/Güvenlik%20ve%20Gizlilik%20Modeli.md)
- [Mimari Kararlar](Ohhike%20Obsidian%20Vault/70%20Kararlar/)
- [Dağıtım rehberi](deploy/README.md)
- [Güvenlik Politikası](SECURITY.md)
