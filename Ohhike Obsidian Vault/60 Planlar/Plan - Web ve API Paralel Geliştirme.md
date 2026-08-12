---
id: plan-web-api-paralel-gelistirme
baslik: Plan - Web ve API Paralel Geliştirme
tip: plan
durum: aktif
alan: sistem
guncellenme: 2026-08-12
ozet: Web shell ile başlayan, API foundation ile devam eden ve feature dilimlerini iki hat üzerinde paralel yürüten uygulama planıdır.
---

# Plan - Web ve API Paralel Geliştirme

## Amaç

Landing ve mobile başlamadan önce web ile API üzerinde çalışan Ohhike çekirdeğini kurmak. Yürütme sırası:

```text
Web shell ve UI temeli
  → API foundation ve ilk health bağlantısı
  → her feature için contract + gerçek DB/API davranışı
  → web doğrudan çalışan servise bağlanır
  → web ve API kalan state/kuralları paralel tamamlar
  → gerçek veriyle entegrasyon + kabul kapısı
  → sıradaki feature
```

Atomik iş listesi [[60 Planlar/Görevler - Web ve API MVP Backlog|Görevler - Web ve API MVP Backlog]] notundadır.

## Uygulama durumu — 2026-08-11

- Faz 0 tamamlandı: web/API runtime, SQLite/Drizzle, contract ve kalite kararları `ADR-0006..0009` ile kilitlendi; gerçek geçici SQLite migration/CRUD spike'ı geçti.
- Faz 1 kod teslimatı tamamlandı: Vite web runtime, route'lar, responsive shell, tema, UI primitive'leri, error/404 ve component testleri çalışıyor.
- Otomatik kapılar geçti: lint, typecheck, 8 component/shell testi ve production build.
- Faz 2 tamamlandı: Express/app factory, env/log/error/güvenlik, gerçek SQLite migration, system endpoint contract'ları, web API client ve gerçek SystemStatus bağlantısı çalışıyor.
- API 9 test, web 8 test ve web→gerçek Express→geçici SQLite smoke testi geçti; mock servis veya sahte health yanıtı yok.
- Bu çalışma ortamında bağlı tarayıcı bulunmadığından responsive görsel/konsol turu kullanıcı kabul maddesi olarak açık; container üst sınırı kullanıcı geri bildirimiyle 1536px'e genişletildi.
- Faz 3 tamamlandı: Better Auth/Drizzle schema, signup/login/session/logout, `/me`, preference default'u, protected web shell ve gerçek web→Express→SQLite auth smoke testi çalışıyor.
- Production-benzeri test yanlış origin'i reddediyor; doğru origin yanıtı Secure/HTTP-only/SameSite cookie taşıyor. İki kullanıcı gerçek Better Auth üzerinden izole preference satırı alıyor.
- Faz 4 tamamlandı: Activity/Today contract'ları, `0002` SQLite migration'ı, CRUD/Today endpoint'leri, web Bugün + Kayıtlar ekranları ve gerçek web→Express→SQLite activity smoke testi çalışıyor.
- Activity sahiplik, invalid domain veri, DB constraint ve DST Today senaryoları gerçek geçici SQLite testleriyle kapsandı.
- Faz 5 tamamlandı: Week/PlanItem/Today v2 contract'ları, `0003` SQLite migration'ı, planning CRUD/complete/move endpoint'leri, web Haftam + Bugün plan section'ı ve gerçek web→Express→SQLite planning smoke testi çalışıyor.
- Planning sahiplik, Pazartesi weekStart, hafta dışı move, complete UTC ve Today v2 yansıması gerçek geçici SQLite testleriyle kapsandı.
- Faz 6 tamamlandı: Nutrition/Today v3 contract'ları, `0004` migration'ı, sahiplik korumalı CRUD, dürüst kalori özeti ve web Bugün beslenme bölümü gerçek servisle çalışıyor.
- Note-only, calorie-only, karma kayıt, invalid content, DB constraint, iki kullanıcı sahipliği ve Today v3 boş domain davranışı gerçek SQLite testleriyle kapsandı.
- Faz 7 kod ve otomatik kabul tamamlandı: preference/profile, tema-timezone senkronu, offline/session/retry, route split, API güvenliği, şema readiness, backup/restore, query/busy, P0 matrisi ve restart kalıcılığı çalışıyor.
- `W-064` için kod kırılımları ve component a11y testleri geçti; bu ortamda bağlı tarayıcı bulunmadığından 320–1440/200% zoom/light-dark/klavye görsel turu manuel kabul olarak açık.

## Kapsam

Bu plan yalnız `apps/web`, `apps/api` ve bunların kullandığı `packages/contracts`, `packages/ui`, `packages/config`, `packages/design-tokens`, `tooling` alanlarını kapsar.

Kapsam dışı:

- Landing uygulamasının ekran geliştirmesi.
- React Native uygulamasının bootstrap veya feature geliştirmesi.
- GPS, wearable, sosyal özellikler ve MVP dışı ürün kapsamı.
- Üretim SaaS altyapısı.

Landing, web/API çekirdeği kararlı hale geldikten sonra; mobile ise web/API P0 sözleşmeleri gerçek kullanımda doğrulandıktan sonra başlar.

## Çalışma modeli

### Üç hat

| Hat                  | Sorumluluk                                                                             | Kaynak gerçeklik                              |
| -------------------- | -------------------------------------------------------------------------------------- | --------------------------------------------- |
| Web                  | App shell, sayfa/bileşen state'leri, erişilebilirlik, API adapter ve kullanıcı kabulü. | Web App Durumu + design system.               |
| API                  | Express, auth, domain kuralları, SQLite, güvenlik ve operasyon.                        | Backend Durumu + sistem tasarımı.             |
| Contract/Integration | Runtime şema, örnek payload, hata kodu ve uçtan uca kabul.                             | `@ohhike/contracts` + API Tasarım Sözleşmesi. |

### Bir feature'ın ritmi

```mermaid
flowchart LR
  A[1. Kullanıcı akışı ve state matrisi] --> B[2. Contract taslağı]
  B --> C[3. Migration + gerçek API happy path]
  C --> D[4. Web UI doğrudan gerçek API'ye bağlanır]
  D --> E1[5A. Web error/loading/a11y state'leri]
  D --> E2[5B. API validation/sahiplik/edge case'leri]
  E1 --> F[6. Gerçek DB ile entegrasyon + kabul]
  E2 --> F
  F --> G[7. Durum notu ve Harita kontrolü]
```

Web ile API bütün faz boyunca sınırsız paralel gitmez. Contract onayından sonra API önce gerçek SQLite üzerinde en küçük çalışan happy path'i açar. Web bu endpoint'e bağlandıktan sonra iki hat paralelleşir: web kullanıcı state'lerini, API validation/güvenlik/edge-case davranışını tamamlar.

### Gerçek veri kuralı

- MSW, mock server, sahte API response'u ve ürün ekranını dolduran sabit JSON kullanılmaz.
- Web feature ekranı, ilgili gerçek endpoint hazır olmadan `başarılı veri` görünümü geliştirmez.
- Boş/loading/error durumları gerçek servis davranışı kapatılarak veya gerçek boş veritabanı üzerinden doğrulanır.
- Geliştirme verisi gerekiyorsa public API akışlarıyla ya da yalnız testlerde gerçek geçici SQLite'a yazarak oluşturulur.
- Network katmanı stub'lanmaz. API integration ve web E2E testleri gerçek Express app + gerçek geçici SQLite kullanır.
- Storybook/component playground varsa yalnız UI primitive'leri gösterir; domain kaydı taklit etmez.

### WIP sınırı

- Aynı anda en fazla bir ana feature entegrasyonda olur.
- Web bir sonraki feature'ın yalnız akış/wireframe/state hazırlığına geçebilir; çalışan API'den bir feature'dan fazla öne gidemez.
- API, UI ve contract olmadan gelecekte kullanılabilecek soyut endpoint üretmez.
- Foundation işleri feature teslimini sürekli erteleyen ayrı bir programa dönüşmez.

## Faz özeti

| Faz | Web hattı                                        | API hattı                                  | Ortak çıkış                             |
| --- | ------------------------------------------------ | ------------------------------------------ | --------------------------------------- |
| 0   | Stack/route/test kararı                          | DB/auth/test kararı                        | ADR ve repo kalite sözleşmesi.          |
| 1   | App shell, header, sidebar, theme, primitive'ler | Yalnız hazırlık/spike                      | Responsive statik ürün kabuğu.          |
| 2   | Gerçek API client ve sistem durumu               | Express/env/log/error/health/DB foundation | Web gerçek `/health` yanıtını gösterir. |
| 3   | Auth ekranları ve session guard                  | Better Auth ve sahiplik temeli             | Signup/login/logout uçtan uca.          |
| 4   | Bugün v1 + aktivite CRUD UI                      | Activity domain + Today v1                 | Aktivite tam dikey dilimi.              |
| 5   | Haftalık plan UI                                 | Planning domain + Today v2                 | Planla, taşı, tamamla.                  |
| 6   | Beslenme UI + Bugün v3                           | Nutrition domain + birleşik query          | Günlük birleşik görünüm.                |
| 7   | Ayarlar, hata ve erişilebilirlik hardening       | Güvenlik, backup, operasyon hardening      | Web/API MVP release adayı.              |

---

## Faz 0 — Kararları ve kalite tabanını kilitle

### Neden önce?

Bootstrap sırasında router, veri cache'i, validation, DB migration ve test yaklaşımını değiştirmemek için yalnız geri çevrilmesi pahalı seçimler kapanır. Feature component'leri tasarlanmaz.

### Web hattı

- React build aracı ve router kararını ADR ile kaydet.
- Server-state/query, form, runtime validation ve gerçek servisli E2E yaklaşımını belirle.
- `apps/web` dosya sınırını tanımla: `app`, `pages`, `features`, `entities`, `shared` gibi sade bir yapı.
- Browser desteği ve environment sözleşmesini belirle.

### API hattı

- TypeScript runtime/dev yaklaşımını belirle.
- `better-sqlite3` üzerindeki query/migration katmanını spike ile seç.
- Better Auth'ın SQLite ve web cookie topolojisini spike planına bağla.
- Testlerde gerçek geçici SQLite kullanımını kararlaştır.

### Ortak

- `contracts` runtime schema kaynağını belirle.
- Lint, typecheck, unit, integration ve build görevlerinin kök komutlarını tanımla.
- Import yönü ve environment secret sınırlarını belgeye/araçlara aktar.

### Çıkış kapısı

- Açık teknoloji kararları ADR veya planlanan kısa spike ile sahiplenilmiş.
- Her workspace için gerçek çalışacak script isimleri belli.
- İlk feature başlamadan contract değişiklik yöntemi net.

## Faz 1 — Web foundation ve genel template

Bu faz kullanıcı örneğindeki ilk adımdır. API uygulama kodu başlamadan web'in görsel ve teknik kabuğu ayağa kalkar; API tarafı yalnız riskli karar spike'larını hazırlar.

### Web teslimatları

1. React + TypeScript uygulama bootstrap ve development server.
2. Design token CSS, Manrope ve first-paint light/dark tema kurulumu.
3. Router ve route placeholder'ları: `Bugün`, `Haftam`, `Kayıtlar`, `Ayarlar`, auth.
4. Desktop app shell:
   - 240px sidebar.
   - Sayfa header/breadcrumb alanı.
   - Ana içerik container'ı.
   - Opsiyonel sağ context slot'u.
5. Tablet/mobile web davranışı:
   - Sidebar drawer/compact navigation.
   - Dar ekran header.
   - Safe responsive spacing.
6. Temel UI primitive'leri:
   - Button, IconButton.
   - Input, Textarea, Select/Combobox tabanı.
   - Card/Section, Badge.
   - Alert, EmptyState, Skeleton.
   - Dialog/Sheet tabanı.
7. Global error boundary ve 404.
8. Route content slot'ları ve boş sayfa başlıkları; domain kartı veya sahte metrik yok.
9. Component test/render altyapısı ve en az shell smoke testi.

### API hattı

- Express/DB/Auth spike sonuçlarını notlar; henüz domain endpoint yazmaz.
- Web'in ihtiyaç duyacağı health response örneğini contract taslağına hazırlar.

### Çıkış kapısı

- Web tek komutla başlar ve production build olur.
- Header/sidebar/navigasyon light/dark ve 320–1440 px aralığında çalışır.
- Klavye ile sidebar, header eylemleri ve route geçişi tamamlanır.
- Shadow yoktur; token dışı renk/radius bulunmaz.
- API olmadan yalnız app chrome, navigasyon ve UI primitive'leri görüntülenir; ürün verisi taklit edilmez.

## Faz 2 — API foundation ve ilk gerçek bağlantı

Bu fazda API hattı liderdir. Web tarafı API client'ı hazırlar ve endpoint çalıştığı anda gerçek sistem durumu yüzeyini bağlar.

### API teslimatları

1. Express + TypeScript bootstrap.
2. Doğrulanmış env ve `.env.example`.
3. App factory ile process/listen ayrımı.
4. Request ID, güvenli yapılandırılmış log ve süre ölçümü.
5. Merkezi 404 ve error middleware; kararlı hata zarfı.
6. CORS, trusted proxy, body limit ve güvenli header tabanı.
7. Graceful shutdown.
8. `/api/v1/system/health`, `/ready`, `/compatibility`.
9. SQLite bağlantısı, foreign keys, aday WAL/busy timeout doğrulaması.
10. Migration komutu ve ilk boş/schema metadata migration'ı.
11. Gerçek geçici SQLite ile integration test harness.
12. Health contract ve API consumer export'u.

### Web teslimatları

- Ortak API client: base URL, timeout/abort, credentials ve error mapping.
- `SystemStatus` geliştirici yüzeyi veya app bootstrap health kontrolü.
- API offline, incompatible ve ready state'leri.
- Gerçek Express app'i başlatan web integration/E2E test düzeni.

### Paralel birleşme noktası

Contract hattı önce health şemasını yayınlar. API gerçek endpoint'i ve integration testini tamamlar. Web daha sonra aynı schema üzerinden doğrudan bu endpoint'e bağlanır; arada değiştirilecek geçici data provider bulunmaz.

### Çıkış kapısı

- Kök komuttan web + API birlikte başlar.
- Web gerçek API health/compatibility yanıtını doğrulanmış contract üzerinden okur.
- API kapalı, ready değil ve sürüm uyumsuz durumları ayrı görünür.
- Temiz DB migration ve ikinci startup başarılıdır.
- Loglarda secret veya body yoktur.

## Faz 3 — Auth dikey dilimi

### Contract önce

- Session/me görünümü.
- Auth hata kodları.
- Signup politikasının okunabilir sonucu.
- Preference başlangıç alanları: timezone ve theme.

### Uygulama sırası

1. API Better Auth schema, signup/login/session/logout ve `GET /me` happy path'ini gerçek test DB'sinde tamamlar.
2. Web login/signup/session akışlarını doğrudan bu API'ye bağlar.
3. İlk gerçek oturum kurulduktan sonra aşağıdaki web ve API hardening işleri paralel ilerler.

### Bağlantı sonrası paralel tamamlama

| Web                                                             | API                                                                 |
| --------------------------------------------------------------- | ------------------------------------------------------------------- |
| Login/signup sayfaları ve bütün form state'leri.                | Better Auth schema, adapter ve route entegrasyonu.                  |
| Session provider/query ve protected route.                      | Cookie, origin, CORS ve CSRF davranışı.                             |
| Logout ve session-expired deneyimi.                             | `GET /me` ve preference başlangıcı.                                 |
| Form primitive testleri; auth davranışı gerçek servisli E2E'de. | Gerçek test SQLite'ında iki kullanıcı ve auth integration testleri. |

### Entegrasyon sırası

`signup → otomatik/manuel login kararı → protected shell → refresh → logout → expired session`.

### Çıkış kapısı

- Kullanıcı kayıt, giriş, refresh ve çıkışı web'de tamamlar.
- Protected route session olmadan veri render etmez.
- Hata metni alan/işlem bağlamında görünür, form değeri korunur.
- Cookie ve CORS production topolojisi test edilir.
- İki kullanıcılı sahiplik test tabanı hazırdır.

## Faz 4 — Bugün v1 ve aktivite CRUD

Bu ilk gerçek ürün dilimidir.

Teslim durumu — 2026-08-11: Kod teslimatı tamamlandı. `ACT-01..05` activity oluşturma, listeleme/gün detayı, custom tür, düzenleme ve silme davranışları web + API üzerinde gerçek servisle çalışıyor. Light/dark, klavye, zoom ve bağlı tarayıcı görsel turu manuel kabul maddesi olarak açık.

### Contract önce

- Activity create/update/response şeması.
- Aktivite türleri, süre ve mesafe canonical birimleri.
- Activity hata kodları.
- `TodayView v1`: aktiviteler ve özet.

### Uygulama sırası

1. API migration + create/list + Today v1 happy path'ini gerçek SQLite üzerinde açar.
2. Web Bugün listesi ve aktivite ekleme formunu doğrudan bu endpoint'lere bağlar.
3. İlk gerçek kayıt ekranda görüldükten sonra edit/delete UI ile API update/delete, sahiplik ve edge-case işleri paralel ilerler.

### Web hattı

- Bugün sayfası: empty/loading/error/data.
- Aktivite listesi ve item/card.
- Hızlı ekle activity formu.
- Düzenleme dialog/sheet'i.
- Silme onayı ve mümkünse geri-al UX'i.
- Query key, cache invalidation ve mutation state'leri.
- URL/date ve kullanıcı timezone davranışı.
- Boş veritabanı ve gerçek endpoint hata yanıtlarıyla tür/validation senaryoları.

### API hattı

- Activity migration, constraint ve index.
- Repository'de `userId` sahiplik zorunluluğu.
- Service validation/domain kuralları.
- CRUD endpoint'leri ve tarih aralığı sorgusu.
- Today query v1.
- Başkasına ait ID, invalid duration/distance ve DST testleri.

### Çıkış kapısı

- PRD `ACT-01..05` web + API üzerinde geçer.
- Oluşturulan aktivite sayfa yenileme ve API restart sonrası korunur.
- Başka kullanıcı aktivitesini okuyamaz/değiştiremez/silemez.
- Yaygın aktivite kaydı hedef akışta 30 saniyeden kısa tamamlanabilir.
- Light/dark, klavye, 200% zoom ve screen reader temel turu geçer.

## Faz 5 — Haftalık plan ve Bugün v2

Teslim durumu — 2026-08-11: Kod teslimatı tamamlandı. `PLN-01..04` haftalık plan görüntüleme, plan item CRUD, completion state ve günler arası taşıma davranışları web + API üzerinde gerçek servisle çalışıyor. Light/dark, klavye, zoom ve bağlı tarayıcı görsel turu manuel kabul maddesi olarak açık.

### Contract önce

- Week response, PlanItem CRUD ve complete/move mutation.
- Pazartesi başlangıcı ve local-date semantiği.
- `TodayView v2`: bugünün plan maddeleri + aktiviteler.

### Uygulama sırası

1. API week read + plan item create + Today v2 happy path'ini gerçek SQLite üzerinde açar.
2. Web week görünümü ve plan ekleme formunu bu endpoint'lere bağlar.
3. İlk gerçek plan maddesi Bugün ekranında görüldükten sonra move/complete, responsive ve edge-case işleri paralel ilerler.

### Web hattı

- Desktop week grid ve gün kolonları.
- Dar ekranda gün seçici + tek gün listesi.
- Plan maddesi ekle/düzenle/sil.
- Tamamla/geri aç.
- Günler arası taşıma; drag olmayan klavye/menu alternatifi.
- Bugün sayfasında plan section'ı.

### API hattı

- Weekly plan/plan item migration ve indexler.
- Week upsert/read, item CRUD.
- Complete ve move domain kuralları.
- Today v2 birleşimi.
- Timezone, hafta sınırı ve sahiplik testleri.

### Çıkış kapısı

- PRD `PLN-01..04` geçer.
- Hafta ve Bugün aynı completion state'ini gösterir.
- Gün taşıma mouse, klavye ve dar ekran kontrolüyle yapılabilir.
- Pazar/Pazartesi ve DST sınır testleri geçer.

## Faz 6 — Beslenme ve Bugün v3

Teslim durumu — 2026-08-11: Kod teslimatı tamamlandı. Eski serbest nutrition entry contract'ı ve eksik kaloriyi sıfır saymayan Today v3 görünümü web + API üzerinde gerçek servisle çalıştı. Ayrı yapısal öğün deneyimi daha sonra Faz 8 ile bu web yüzeyinin yerini aldı; API contract'ı geriye uyumluluk için korunuyor.

### Contract önce

- Nutrition entry CRUD.
- Opsiyonel calorie + zorunlu `note veya calorie` kuralı.
- `TodayView v3`: activity + planning + nutrition.

### Uygulama sırası

1. API nutrition create/list + Today v3 happy path'ini gerçek SQLite üzerinde açar.
2. Web beslenme formu ve günlük listeyi bu endpoint'lere bağlar.
3. Gerçek kayıt Bugün görünümünde görüldükten sonra edit/delete, eksik veri, sahiplik ve erişilebilirlik işleri paralel ilerler.

### Web hattı

- Beslenme hızlı ekle formu.
- Günlük kayıt listesi ve CRUD.
- Eksik kalori durumunu sıfır gibi göstermeyen özet.
- Bugün birleşik section ve loading/error sınırları.

### API hattı

- Nutrition migration/index.
- CRUD ve günlük sorgu.
- Kalori/not constraint'i.
- Today v3 birleşik query.
- Sahiplik ve validation testleri.

### Çıkış kapısı

- Serbest nutrition entry CRUD ve Today v3 contract'ı geçer.
- Eksik veri dürüst gösterilir; tıbbi öneri üretilmez.
- Bugün endpoint'i kısmi domain boşluğunda kararlı response verir.

## Faz 7 — Ayarlar ve web/API release hardening

### Web hattı

- Profil ve preferences ekranı.
- Theme `system/light/dark` kalıcı senkronizasyonu.
- Timezone ve P1'e alınırsa distance unit.
- Global offline/session-expired/retry davranışı.
- Route-level code split ve bundle/performance ölçümü.
- Erişilebilirlik ve responsive kabul matrisi.
- Yakalanmamış hata ve hassas log kontrolü.

### API hattı

- Preference endpoint ve validation.
- Rate limit, body limit, CORS/cookie/security header hardening.
- Migration startup/command politikasının uygulanması.
- Backup/restore komutu ve operasyon smoke testi.
- Readiness, version ve structured log son hali.
- Temel liste/query performansı ve SQLite busy testi.
- Dependency/güvenlik taraması bulguları.

### Ortak

- P0 requirement → test/kanıt izlenebilirliği.
- Temiz kurulum → auth → activity → plan → nutrition smoke.
- API restart ve persistence.
- Vault durum/rehber/ADR güncelliği.

### Çıkış kapısı

Web ve API, landing/mobile başlamasına uygun kararlı MVP çekirdeğidir. Açık kritik/yüksek güvenlik hatası yoktur; contract'lar mobile tüketimi için yeterince kararlıdır.

## Faz 8 — Besin kataloğu ve ayrı öğün takibi

Teslim durumu — 2026-08-12: Kod teslimatı tamamlandı. 5037 satırlık gerçek katalog, FTS5 arama, server-side gramaj/kalori hesabı, atomik öğün kaydı ve ayrı responsive Beslenme route'u çalışıyor. Bağlı tarayıcı görsel kabul turu kullanıcı kontrolüne açık.

### Contract ve veri

- Katalog arama response'u ve sınırlı query contract'ı.
- Adlandırılmış öğün + benzersiz yiyecek/gramaj request'i.
- `0005` katalog, FTS5, öğün ve snapshot kalem migration'ı.
- Backend'de deterministik kalori hesabı ve tek transaction yazımı.

### Web hattı

- Sidebar'da ayrı Beslenme route'u; Bugün detayından beslenme formunun çıkarılması.
- Bugün varsayılanlı ad/tarih modalı.
- Gerçek katalog kartları, arama, gramaj ekle/düzenle/çıkar.
- Özet ve kaydet adımı; loading/error sınırları.
- Tarih aralıklı öğün geçmişi, toplamlar ve onaylı silme.

### Çıkış kapısı

- Web'e katalog JSON veya mock data bundle edilmez.
- API entegrasyon testi FTS arama, gramaj hesabı, kalıcılık, sahiplik ve silmeyi gerçek SQLite üzerinde geçer.
- Katalog değişikliği geçmiş öğün snapshot'ını değiştirmez.
- Dar ekranda seçim, özet ve geçmiş tek kolona uyarlanır.

## Her task için Definition of Done

Bir görev ancak şunlar sağlandığında tamamlanır:

- Davranış ve kapsam görev kabulüyle eşleşir.
- Typecheck/lint ilgili workspace'te geçer.
- Mantıklı seviyede unit/component/integration testi vardır.
- Loading, empty, error, success ve yetkisiz state etkisi değerlendirilmiştir.
- Yeni ham renk/radius veya doğrulanmamış API tipi eklenmemiştir.
- Web runtime'ında mock network provider, sahte response veya sabit domain verisi eklenmemiştir.
- Güvenlik/sahiplik etkisi varsa negatif test vardır.
- Yapısal gerçeklik değiştiyse aynı turda Web/Backend Durumu güncellenmiştir.
- `pnpm vault:index && pnpm vault:check` geçer.

## Feature başlatma kapısı

Bir feature implementasyona girmeden:

1. PRD requirement ID'leri seçilmiş.
2. Kullanıcı mutlu yol + error/empty/loading state matrisi yazılmış.
3. Request/response/hata contract taslağı var.
4. DB/timezone/sahiplik etkisi anlaşılmış.
5. Web ve API task'ları birer küçük bağımsız parçaya bölünmüş.

## Feature bitirme kapısı

1. Web baştan itibaren gerçek API ile çalışır; geçici network provider yoktur.
2. Runtime response validation veya güvenli adapter vardır.
3. API auth/sahiplik ve validation testleri geçer.
4. En az bir uçtan uca mutlu yol ve kritik hata yolu doğrulanır.
5. İki canlı durum notu güncellenir.
