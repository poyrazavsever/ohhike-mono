---
id: gorevler-web-api-mvp-backlog
baslik: Görevler - Web ve API MVP Backlog
tip: plan
durum: planlandi
alan: sistem
guncellenme: 2026-08-12
ozet: Web ve API geliştirmesini küçük, bağımlılığı ve kabulü açık görevler halinde sıralar.
---

# Görevler - Web ve API MVP Backlog

## Yürütme durumu — 2026-08-11

| Faz | Durum                            | Kanıt / açık madde                                                                                                                              |
| --- | -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| F0  | Tamamlandı                       | `X-001..X-010`; ADR-0006..ADR-0009; gerçek SQLite migration/CRUD spike; kök kalite komutları ve `.env.example`.                                |
| F1  | Kod ve otomatik kabul tamamlandı | `W-001..W-015`; 8 test, lint, typecheck ve build geçti. Bağlı tarayıcı olmadığı için responsive görsel/konsol matrisi manuel kabul olarak açık. |
| F2  | Tamamlandı                       | `A-001..A-012`, `C-001`, `W-016..W-018`, `I-001..I-002`; gerçek SQLite/HTTP/web client smoke geçti.                                               |
| F3  | Tamamlandı                       | `C-010`, `A-020..A-026`, `W-020..W-025`, `I-010..I-011`; gerçek Better Auth/SQLite ve web auth smoke geçti.                                     |
| F4  | Tamamlandı                       | `C-020`, `A-030..A-036`, `W-030..W-036`, `I-020..I-021`; gerçek Activity/Today web→Express→SQLite akışı geçti.                      |
| F5  | Tamamlandı                       | `C-030`, `A-040..A-045`, `W-040..W-046`, `I-030..I-031`; gerçek Planning/Today v2 web→Express→SQLite akışı geçti.                   |
| F6  | Tamamlandı                       | `C-040`, `A-050..A-054`, `W-050..W-053`, `I-040..I-041`; gerçek Nutrition/Today v3 web→Express→SQLite akışı geçti.             |
| F7  | Kod ve otomatik kabul tamamlandı | `C-050`, `A-060..A-066`, `W-060..W-063`, `X-060`, `I-050..I-051`; 29 API, 18 web ve 6 gerçek entegrasyon testi geçiyor. `W-064` bağlı tarayıcı görsel/zoom turu manuel açık. |

F1 manuel tarayıcı kabulü kapanırken `W-004`, `W-009`, `W-010..W-012` light/dark, focus, drawer ve 320–1440 px matrisiyle tekrar gözden geçirilir. Bu açık kabul maddesi Faz 1 kodunun tamamlandığı fakat görsel QA'nın henüz kanıtlanmadığı anlamına gelir.

## Kullanım

- Kimlikler commit, PR, issue ve durum notlarında değişmeden kullanılır.
- Bir görev ideal olarak tek odaklı commit/PR büyüklüğündedir.
- `XS` birkaç saat, `S` yaklaşık yarım–bir iş günü, `M` en fazla birkaç odaklı iş günü anlamında kaba karmaşıklıktır; tarih sözü değildir.
- Bir görev `M` sınırını aşıyorsa başlamadan bölünür.
- Sıra ve paralellik için [[60 Planlar/Plan - Web ve API Paralel Geliştirme|Plan - Web ve API Paralel Geliştirme]] kaynak alınır.
- Mock server, network stub, sahte JSON ve domain fixture'ı backlog kapsamında kullanılmaz.
- Test verisi yalnız gerçek Express uygulaması ve geçici/yerel SQLite üzerinden üretilir.

## F0 — Kararlar ve repo kalite tabanı

| ID    | Boyut | Görev                                                                         | Kabul                                                           | Bağımlılık   |
| ----- | ----- | ----------------------------------------------------------------------------- | --------------------------------------------------------------- | ------------ |
| X-001 | S     | Web build/router seçeneklerini spike et ve ADR yaz.                           | Seçim, alternatif, trade-off ve script modeli kayıtlı.          | —            |
| X-002 | S     | Web query/form/runtime validation yaklaşımını kararlaştır.                    | Server state, form ve contract sorumlulukları çakışmıyor.       | X-001        |
| X-003 | S     | API TypeScript runtime ve dev runner'ı kararlaştır.                           | Dev, build ve production start komutları belli.                 | —            |
| X-004 | M     | SQLite query/migration seçeneklerini gerçek spike ile karşılaştır ve ADR yaz. | Temp DB'de migration + CRUD kanıtı var.                         | X-003        |
| X-005 | S     | Better Auth web cookie/origin spike planını yaz.                              | Test topolojisi ve bilinmeyenler açık.                          | X-003        |
| X-006 | S     | Contract runtime schema kaynağını belirle.                                    | Server validation ve web inference aynı kaynaktan üretilebilir. | X-002, X-003 |
| X-007 | M     | Ortak TypeScript config paketini kur.                                         | Web/API/contracts typecheck gerçek çalışıyor.                   | X-001, X-003 |
| X-008 | M     | Ortak lint/format config kur.                                                 | Kök lint en az web/API/contracts üzerinde görev çalıştırıyor.   | X-007        |
| X-009 | S     | Unit/component/integration test komutlarını tanımla.                          | Kök test gerçek fakat küçük smoke testler çalıştırıyor.         | X-007        |
| X-010 | XS    | Repo development env ve secret sınırını yaz.                                  | `.env.example` yeri, public/private prefix kuralları belli.     | X-001, X-003 |

## F1 — Web foundation ve template

| ID    | Boyut | Görev                                                           | Kabul                                                                  | Bağımlılık          |
| ----- | ----- | --------------------------------------------------------------- | ---------------------------------------------------------------------- | ------------------- |
| W-001 | M     | `apps/web` React + TypeScript bootstrap.                        | Dev server ve production build çalışıyor.                              | X-001, X-007        |
| W-002 | S     | Router ve route placeholder'larını kur.                         | Bugün, Haftam, Kayıtlar, Ayarlar, auth ve 404 gezilebilir.             | W-001               |
| W-003 | S     | Design token CSS ve global reset/base style ekle.               | Ham renk olmadan light tema render oluyor.                             | W-001               |
| W-004 | M     | First-paint tema bootstrap ve `system/light/dark` provider kur. | Yanlış tema parlaması yok; seçim DOM'a yansıyor.                       | W-003               |
| W-005 | S     | Manrope asset/fallback ve tipografi stillerini kur.             | Türkçe karakter, font fallback ve metric stilleri doğrulanmış.         | W-003               |
| W-006 | S     | Button ve IconButton primitive'leri.                            | Varyant, size, loading, disabled, focus testli.                        | W-003               |
| W-007 | M     | Input/Textarea/field primitive'leri.                            | Label, hint, error ve erişilebilir ilişki testli.                      | W-003               |
| W-008 | M     | Card/Section/Badge/Alert/EmptyState/Skeleton primitive'leri.    | Light/dark state örnekleri mevcut.                                     | W-003               |
| W-009 | M     | Dialog/Sheet temel erişilebilir yapısı.                         | Focus trap, Escape ve focus return çalışıyor.                          | W-006               |
| W-010 | M     | Desktop app shell ve 240px sidebar.                             | Route active/focus state ve ana content slot çalışıyor.                | W-002, W-006, W-008 |
| W-011 | M     | Header, page title ve action/context slotları.                  | Sayfa bazlı title/actions ve responsive davranış var.                  | W-010               |
| W-012 | M     | Tablet/dar ekran navigation uyarlaması.                         | 320, 768 ve 1024 px'te navigasyon kullanılabilir.                      | W-010, W-009        |
| W-013 | S     | Global error boundary ve 404 deneyimi.                          | Hata/yeniden dene ve bilinmeyen route state'i var.                     | W-002, W-008        |
| W-014 | S     | Route content slot'ları ve boş sayfa başlıkları.                | Header, ana içerik ve context slot çalışır; sahte metrik/kayıt yoktur. | W-011, W-012        |
| W-015 | S     | Shell component/smoke testleri.                                 | Klavye navigasyonu ve tema render testi geçer.                         | W-010..W-014        |

## F2 — API foundation ve health entegrasyonu

| ID    | Boyut | Görev                                             | Kabul                                                                                  | Bağımlılık                 |
| ----- | ----- | ------------------------------------------------- | -------------------------------------------------------------------------------------- | -------------------------- |
| A-001 | M     | `apps/api` Express + TypeScript bootstrap.        | Dev, build ve production start çalışıyor.                                              | X-003, X-007               |
| A-002 | M     | App factory ile process entry'yi ayır.            | Integration test port dinlemeden app çağırabiliyor.                                    | A-001                      |
| A-003 | S     | Env runtime validation ve `.env.example`.         | Eksik/yanlış zorunlu env startup'ı reddediyor.                                         | X-010, A-001               |
| A-004 | S     | Request ID ve güvenli logger.                     | Method, route, status, süre var; body/secret yok.                                      | A-002                      |
| A-005 | S     | Merkezi error sınıfları ve middleware.            | Kararlı `{ error: ... }` zarfı ve requestId dönüyor.                                   | A-002, X-006               |
| A-006 | S     | 404, JSON body limit ve malformed JSON davranışı. | Ayrı hata kodları integration testli.                                                  | A-005                      |
| A-007 | M     | CORS, trusted proxy ve security header tabanı.    | Credential + wildcard yok; env origin doğrulanıyor.                                    | A-003                      |
| A-008 | S     | Graceful shutdown.                                | SIGTERM yeni istek almayı bırakıp kaynakları kapatıyor.                                | A-002                      |
| A-009 | M     | SQLite bağlantı factory'si.                       | Foreign key açık; path doğrulama ve close var.                                         | X-004, A-003               |
| A-010 | M     | Migration runner ve ilk metadata migration.       | Temiz DB ve ikinci çalıştırma başarılı.                                                | A-009                      |
| A-011 | M     | Temp SQLite integration test harness.             | Testler izole DB ve migration kullanıyor.                                              | A-010, X-009               |
| C-001 | S     | Health/ready/compatibility contract'ları.         | Runtime schema ve tip export ediliyor; API integration testi gerçek yanıtı doğruluyor. | X-006                      |
| A-012 | M     | System endpoint'lerini uygula.                    | Liveness/readiness/compatibility contract testleri geçer.                              | A-004, A-005, A-010, C-001 |
| W-016 | M     | Web API client ve error adapter.                  | Base URL, credentials, abort ve contract parse var.                                    | W-001, C-001               |
| W-017 | M     | Gerçek servisli web integration test harness.     | Test, Express app + geçici SQLite başlatıp browser'a gerçek base URL verir.            | A-011, A-012, W-016        |
| W-018 | S     | App bootstrap health state'i.                     | Gerçek API online/offline/ready değil state'leri gösterilir.                           | W-017                      |
| I-001 | S     | Web + API ortak dev komutu.                       | Kökten iki process başlar, port/env çakışmaz.                                          | W-001, A-012               |
| I-002 | S     | Health uçtan uca smoke.                           | Web gerçek API contract'ını okuyup state render eder.                                  | W-018, I-001               |

## F3 — Auth

| ID    | Boyut | Görev                                             | Kabul                                                                                   | Bağımlılık          |
| ----- | ----- | ------------------------------------------------- | --------------------------------------------------------------------------------------- | ------------------- |
| C-010 | M     | Auth/me/preference contract'ları ve hata kodları. | Session/me runtime şemaları hazır ve gerçek endpoint testinde doğrulanıyor.             | X-005, X-006        |
| A-020 | M     | Better Auth schema ve SQLite adapter.             | Migration sonrası auth tabloları oluşuyor.                                              | A-010, C-010        |
| A-021 | M     | Better Auth Express entegrasyonu.                 | Signup/login/session/logout integration testli.                                         | A-020               |
| A-022 | M     | Cookie, origin ve CSRF politikasını uygula.       | Local ve production-benzeri topoloji testli.                                            | A-007, A-021        |
| A-023 | S     | Auth context middleware/helper.                   | Korunan route userId alıyor, session yoksa kararlı 401.                                 | A-021               |
| A-024 | M     | User preferences migration ve default oluşturma.  | Timezone/theme default'u tek kullanıcıya bağlı.                                         | A-020               |
| A-025 | M     | `GET /me` ve preference başlangıç endpoint'i.     | Contract ve sahiplik testleri geçer.                                                    | A-023, A-024        |
| A-026 | S     | Gerçek DB'de iki kullanıcı test factory'si.       | Better Auth üzerinden kullanıcı açar ve negatif sahiplik testlerinde tekrar kullanılır. | A-023               |
| W-020 | M     | Login formunu gerçek auth servisine bağla.        | Success, field error, server error ve loading gerçek response ile doğrulanır.           | W-007, W-017, A-025 |
| W-021 | M     | Signup formu ve signup policy state'i.            | Kapalı/açık kayıt ve validation gerçek servis yanıtıyla görünür.                        | W-020, A-021        |
| W-022 | M     | Session provider/query.                           | Bootstrap, refresh ve expired session gerçek `/me` ile ayrışıyor.                       | W-016, A-025        |
| W-023 | S     | Protected route.                                  | Session bilinmeden veri flash etmiyor; yoksa login'e gider.                             | W-022, W-002        |
| W-024 | S     | Logout ve session-expired deneyimi.               | Cache temizlenir, geri navigasyon veri göstermez.                                       | W-022               |
| W-025 | S     | Auth component testleri.                          | Klavye, field error ve submit kilidi testli.                                            | W-020..W-024        |
| I-010 | M     | Auth gerçek API entegrasyonu.                     | Signup/login/refresh/logout web'de geçer.                                               | A-025, W-025        |
| I-011 | S     | Production-benzeri cookie/CORS smoke.             | Yanlış origin reddedilir, doğru origin session taşır.                                   | I-010, A-022        |

## F4 — Aktivite ve Bugün v1

| ID    | Boyut | Görev                                                    | Kabul                                                                        | Bağımlılık                 |
| ----- | ----- | -------------------------------------------------------- | ---------------------------------------------------------------------------- | -------------------------- |
| C-020 | M     | Activity ve Today v1 contract'ları.                      | CRUD, liste, türler ve hata kodları runtime şemalı.                          | C-010                      |
| A-030 | M     | Activity migration + constraint/index.                   | Clean migration ve invalid row DB testleri geçer.                            | A-010, C-020               |
| A-031 | M     | Activity repository.                                     | Bütün nesne sorguları `userId` gerektiriyor.                                 | A-030                      |
| A-032 | M     | Activity service/domain validation.                      | Tür, custom ad, süre ve mesafe kuralları unit testli.                        | A-031                      |
| A-033 | M     | Activity create/list/get endpoint'leri.                  | Contract + auth + tarih aralığı integration testli.                          | A-032, A-023               |
| A-034 | M     | Activity update/delete endpoint'leri.                    | Sahiplik ve not-found davranışı testli.                                      | A-033                      |
| A-035 | M     | Today query v1.                                          | Kullanıcının yerel gün aktivitelerini döndürüyor.                            | A-033, A-025               |
| A-036 | M     | Activity güvenlik/timezone negatif testleri.             | İkinci kullanıcı ve seçili DST senaryoları geçer.                            | A-026, A-034, A-035        |
| W-030 | M     | Activity list/card UI'ı gerçek liste endpoint'ine bağla. | Gerçek boş DB, loading, hata ve API ile eklenmiş kayıt görünür.              | W-008, A-033, C-020        |
| W-031 | M     | Activity create formunu gerçek endpoint'e bağla.         | Tür, süre, mesafe ve custom ad gerçek validation ile çalışır.                | W-007, A-033, C-020        |
| W-032 | M     | Activity edit dialog/sheet'i gerçek endpoint'e bağla.    | Değer yükleme, validation, save ve cancel gerçek kayıtla çalışır.            | W-009, W-031, A-034        |
| W-033 | S     | Activity delete confirm/feedback.                        | Gerçek kayıt silinir; loading ve failure response görünür.                   | W-009, W-030, A-034        |
| W-034 | M     | Activity query/mutation adapter.                         | Gerçek API cache key ve invalidation tek yerde tanımlı.                      | W-016, W-030..W-033, A-035 |
| W-035 | M     | Today v1 sayfasını gerçek modele bağla.                  | Tarih, summary ve list state'leri contract üzerinden.                        | W-014, W-034               |
| W-036 | S     | Activity form ve erişilebilirlik unit testleri.          | Saf validation/interaction testli; network başarılı yanıtı taklit edilmiyor. | W-035                      |
| I-020 | M     | Activity CRUD gerçek API entegrasyonu.                   | Create/edit/delete refresh sonrası kalıcı.                                   | A-036, W-036               |
| I-021 | M     | Activity sahiplik ve E2E smoke.                          | İki kullanıcı izolasyonu + bir tam web akışı geçer.                          | I-020                      |
| I-022 | S     | Aktivite erişilebilirlik kabul turu.                     | Light/dark, klavye, zoom ve ad/rol/state kontrolü.                           | I-020                      |

## F5 — Haftalık plan ve Bugün v2

| ID    | Boyut | Görev                                                        | Kabul                                                                          | Bağımlılık                 |
| ----- | ----- | ------------------------------------------------------------ | ------------------------------------------------------------------------------ | -------------------------- |
| C-030 | M     | Week/PlanItem/Today v2 contract'ları.                        | Local date, complete ve move açık semantik taşır.                              | C-020                      |
| A-040 | M     | Weekly plan + item migration/index.                          | Unique week ve item constraint'leri testli.                                    | A-010, C-030               |
| A-041 | M     | Planning repository/service.                                 | Week upsert ve gün sınırı kuralları testli.                                    | A-040                      |
| A-042 | M     | Week read + item create/update/delete.                       | Auth/contract/sahiplik integration testli.                                     | A-041, A-023               |
| A-043 | M     | Complete ve move mutation'ları.                              | Hafta dışı gün reddedilir; completion UTC saklanır.                            | A-042                      |
| A-044 | M     | Today query v2.                                              | Plan items + activities tek contract'ta.                                       | A-035, A-043               |
| A-045 | M     | Hafta/timezone/sahiplik negatif testleri.                    | Pazar/Pazartesi, DST ve ikinci kullanıcı geçer.                                | A-026, A-044               |
| W-040 | M     | Desktop week grid'i gerçek week endpoint'ine bağla.          | Gerçek boş hafta ve API ile eklenmiş maddeler, keyboard traversal ile görünür. | W-008, C-030, A-042        |
| W-041 | M     | Dar ekran gün seçici/listesi.                                | 320px'te yatay taşmadan kullanılabilir.                                        | W-040                      |
| W-042 | M     | Plan item create/edit formunu gerçek endpoint'e bağla.       | Kategori, başlık, hedef ve gün gerçek validation ile çalışır.                  | W-007, C-030, A-042        |
| W-043 | S     | Complete/reopen kontrolünü gerçek mutation'a bağla.          | State yalnız renkle anlatılmaz ve refresh sonrası korunur.                     | W-040, A-043               |
| W-044 | M     | Move UI ve drag olmayan alternatifi gerçek mutation'a bağla. | Menü/klavye ve dar ekran yolu veriyi gerçekten taşır.                          | W-041, W-043, A-043        |
| W-045 | M     | Planning query/mutation adapter.                             | Gerçek Week/Today cache tutarlı invalid edilir.                                | W-016, W-042..W-044, A-044 |
| W-046 | M     | Bugün v2 plan section.                                       | Week ve Today completion aynı state'i gösterir.                                | W-035, W-045               |
| I-030 | M     | Planning gerçek API entegrasyonu.                            | CRUD/move/complete refresh sonrası kalıcı.                                     | A-045, W-046               |
| I-031 | M     | Planning E2E ve erişilebilirlik smoke.                       | Planla → bugün tamamla → haftada gör akışı geçer.                              | I-030                      |

## F6 — Beslenme ve Bugün v3

| ID    | Boyut | Görev                                                     | Kabul                                                           | Bağımlılık          |
| ----- | ----- | --------------------------------------------------------- | --------------------------------------------------------------- | ------------------- |
| C-040 | M     | Nutrition ve Today v3 contract'ları.                      | Null/eksik calorie semantiği açıktır.                           | C-030               |
| A-050 | M     | Nutrition migration/index/constraint.                     | Note veya calorie zorunluluğu testli.                           | A-010, C-040        |
| A-051 | M     | Nutrition repository/service.                             | Sahiplik ve validation unit/integration testli.                 | A-050               |
| A-052 | M     | Nutrition CRUD endpoint'leri.                             | Gün sorgusu ve bütün mutation'lar contract uyumlu.              | A-051, A-023        |
| A-053 | M     | Today v3 birleşik query.                                  | Boş domain'lerde kararlı response.                              | A-044, A-052        |
| A-054 | S     | Nutrition sahiplik/validation negatif testleri.           | İkinci kullanıcı ve invalid calorie geçer.                      | A-026, A-053        |
| W-050 | M     | Nutrition hızlı ekle formunu gerçek endpoint'e bağla.     | Note-only, calorie-only ve ikisi gerçek validation ile çalışır. | W-007, C-040, A-052 |
| W-051 | M     | Nutrition liste/edit/delete UI'ı gerçek endpoint'e bağla. | Gerçek boş/error/data ve destructive state'ler doğrulanır.      | W-050, W-009, A-052 |
| W-052 | M     | Nutrition query/mutation adapter.                         | Gerçek gün ve Today cache tutarlı.                              | W-016, W-051, A-053 |
| W-053 | M     | Bugün v3 birleşik section.                                | Eksik kalori sıfır gösterilmiyor.                               | W-046, W-052        |
| I-040 | M     | Nutrition gerçek API entegrasyonu.                        | CRUD + Today refresh/persistence geçer.                         | A-054, W-053        |
| I-041 | S     | Nutrition içerik/erişilebilirlik turu.                    | Tıbbi iddia yok; label/error ve tema kontrolü geçer.            | I-040               |

## F7 — Ayarlar ve hardening

| ID    | Boyut | Görev                                           | Kabul                                                 | Bağımlılık          |
| ----- | ----- | ----------------------------------------------- | ----------------------------------------------------- | ------------------- |
| C-050 | S     | Preference update contract'ını tamamla.         | Theme/timezone ve seçilirse distance unit şemalı.     | C-010               |
| A-060 | M     | Preference update endpoint.                     | Validation, sahiplik ve contract testli.              | A-025, C-050        |
| W-060 | M     | Ayarlar/profil sayfası.                         | Theme/timezone save/loading/error state'leri var.     | W-007, C-050        |
| W-061 | S     | Local + server tema senkronizasyonu.            | İlk paint ve oturum sonrası tercih tutarlı.           | W-004, W-060, A-060 |
| W-062 | M     | Global offline/retry/session-expired davranışı. | Feature'lar ortak politika kullanıyor.                | W-016, W-024        |
| W-063 | M     | Route split ve web performans ölçümü.           | Bundle raporu ve kritik route hedefleri kayıtlı.      | W-053               |
| W-064 | M     | Tüm P0 responsive/a11y matrisi.                 | 320–1440, 200% zoom, klavye ve theme turu kayıtlı.    | I-041, W-061        |
| A-061 | M     | Rate/body/CORS/cookie hardening.                | Production-benzeri güvenlik smoke geçer.              | A-022, A-052        |
| A-062 | M     | Migration production komut/politikası.          | Temiz/upgrade/uyumsuz schema davranışı testli.        | A-010               |
| A-063 | M     | Backup komutu.                                  | Tutarlı yedek + metadata/integrity sonucu var.        | A-009, A-062        |
| A-064 | M     | Restore operasyon smoke.                        | Temiz volume'a restore ve veri doğrulama geçer.       | A-063               |
| A-065 | S     | Readiness/version/log hardening.                | Operatör sinyali yeterli, hassas veri yok.            | A-012, A-062        |
| A-066 | M     | Kritik query ve SQLite busy testi.              | Ölçüm kayıtlı; açık darboğaz sahiplenilmiş.           | A-053               |
| X-060 | M     | P0 requirement izlenebilirlik matrisi.          | Her P0 madde test veya kabul kanıtına bağlı.          | I-041, W-064, A-066 |
| I-050 | M     | Temiz kurulum tam smoke.                        | Migrate → signup → activity → plan → nutrition geçer. | X-060, A-064        |
| I-051 | S     | Web/API release doküman güncellemesi.           | Durum, rehber, env ve gerçek komutlar senkron.        | I-050               |

## İlk başlanacak kuyruk

Sıra:

```text
X-001 → X-002 → X-006
X-003 → X-004
X-007 → X-008 → X-009
W-001 → W-002 → W-003 → W-004/W-005
W-006/W-007/W-008 → W-010 → W-011 → W-012 → W-014
```

Web shell kabulünden hemen sonra API kuyruğu:

```text
A-001 → A-002 → A-003/A-004/A-005
A-009 → A-010 → A-011
C-001 → A-012
W-016/W-017 → W-018 → I-001 → I-002
```

İlk feature kuyruğu auth'tur: `C-010` → `A-020..A-025` ile gerçek auth happy path → `W-020..W-024` ile doğrudan bağlantı. İlk gerçek oturumdan sonra web state'leri ile API security/edge-case işleri paralel açılır.
