---
id: durum-backend
baslik: Backend Durumu
tip: durum
durum: aktif
alan: backend
guncellenme: 2026-12-31
ozet: Çalışan Express/SQLite MVP API, preference ve release operasyon hardening durumunu tutar.
---

# Backend Durumu

## Çalışan durum

- Workspace: `src-backend`
- Express 5 + TypeScript ESM runtime, side-effect içermeyen app factory ve ayrı process entry çalışıyor.
- Local API varsayılan `127.0.0.1:3001` adresinde; `pnpm dev` web ve API'yi birlikte başlatıyor.
- Zod ile env doğrulaması, request ID, body içermeyen yapılandırılmış log, Helmet, credential CORS, trusted proxy ve 64kb JSON sınırı aktif.
- Merkezi 404/validation/malformed JSON/body too large/internal error zarfı `@ohhike/contracts` ile uyumlu.
- `/api/v1/system/health`, `/ready` ve `/compatibility` endpoint'leri gerçek runtime, SQLite ve istemci sürüm durumunu veriyor.
- `better-sqlite3` + Drizzle bağlantısı foreign key, WAL ve 5000ms busy timeout ile açılıyor.
- Versiyonlanan ilk `system_metadata` migration'ı ve idempotent `pnpm db:migrate` komutu çalışıyor.
- SIGINT/SIGTERM akışı yeni istek alımını durdurup HTTP sunucusu ile SQLite'ı kapatıyor.
- Better Auth `1.6.x` email/parola handler'ı `/api/auth/*` altında Express JSON parser'dan önce çalışıyor; signup otomatik session kuruyor.
- Kayıt herkese açıktır; `SIGN_UP_ENABLED=false` hem `/api/v1/auth/policy` yanıtını hem kayıt endpoint'ini kapatır.
- İlk hesap yetki kazanmaz. `GET/POST /api/v1/users` yalnız `OPERATOR_USER_IDS` listesindeki hesaplara açıktır; liste varsayılan olarak boştur ([[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]]).
- Resmi Better Auth CLI'sinin ürettiği `user`, `session`, `account`, `verification` tabloları ve Ohhike `user_preferences` tablosu `0001` Drizzle migration'ında versiyonlandı.
- `GET /api/v1/auth/policy` kayıt/parola politikasını, korumalı `GET /api/v1/me` session kullanıcısı ile başlangıç timezone/theme tercihini contract'lı döndürüyor.
- Korumalı `PATCH /api/v1/me/preferences`, partial veya tam theme/timezone güncellemesini gerçek IANA timezone doğrulaması ve kullanıcı sahipliğiyle kaydediyor.
- Ortak auth context geçerli session olmadan `AUTH_REQUIRED` 401 üretiyor ve sonraki repository sahiplik sorguları için doğrulanmış `user.id` sağlıyor.
- `activities` tablosu `0002` migration'ında oluşturuldu; kind/customKind, pozitif süre, opsiyonel pozitif mesafe, not uzunluğu ve `(user_id, started_at)` index'i DB seviyesinde korunuyor.
- Korumalı activity endpoint'leri çalışıyor: `GET/POST /api/v1/activities`, `GET/PATCH/DELETE /api/v1/activities/:activityId`.
- `GET /api/v1/today?date=YYYY-MM-DD`, kullanıcının `user_preferences.timezone` değerine göre yerel günü UTC aralığına çevirip activity summary ve liste döndürüyor.
- Activity repository bütün nesne sorgularında `userId` zorunlu çalışıyor; başka kullanıcının kaydı 404 davranışıyla izole ediliyor.
- `weekly_plans` ve `plan_items` tabloları `0003` migration'ında oluşturuldu; `(user_id, week_start)` unique, plan item category/title/target/position constraint ve plan item index'i çalışıyor.
- Korumalı planning endpoint'leri çalışıyor: `GET /api/v1/weeks/:weekStart`, `POST /api/v1/plan-items`, `PATCH/DELETE /api/v1/plan-items/:planItemId`, `PATCH /complete`, `PATCH /move`.
- Week read Pazartesi `weekStart` ister; plan item create ilgili haftayı idempotent oluşturur, complete UTC `completed_at` saklar ve move yalnız aynı hafta içi hedef güne izin verir.
- `nutrition_entries` tablosu `0004` migration'ında oluşturuldu; localDate, nullable mealType/calories/note, note-veya-calorie constraint'i ve `(user_id, local_date)` index'i çalışıyor.
- `src-backend/catalog/open-food-calories.tr.json` altındaki 5037 `name` alanının tamamı Türkçeleştirildi; uluslararası özel adlar korunurken `poached/scrambled/boiled/fried` gibi İngilizce hazırlama terimlerinin kalmaması kaynak testiyle korunuyor.
- Server-only kaynak ilk katalog isteğinde tek transaction ile `food_catalog` tablosuna seed ediliyor; Türkçe ve İngilizce adlar FTS5 `unicode61` indeksiyle aranıyor. `food_catalog_source_version=2`, daha önce seed edilmiş instance'ların Türkçe adlarını ilk katalog isteğinde aynı ID'lerle otomatik upsert ediyor.
- `0005` migration'ı `food_catalog`, `food_catalog_fts`, `nutrition_meals` ve `nutrition_meal_items` yapılarını ekledi; readiness schema version `5` ve FTS tablosunu zorunlu kontrol ediyor.
- Korumalı `GET /api/v1/foods`, `GET/POST /api/v1/nutrition-meals` ve `DELETE /api/v1/nutrition-meals/:mealId` endpoint'leri katalog arama, tarih aralıklı geçmiş, atomik öğün yazma ve sahiplik korumalı silme davranışıyla çalışıyor.
- Öğün kalemlerinde katalog adı, İngilizce ad, emoji ve `kcal_per_100g` snapshot'ı saklanıyor; kalori yalnız backend'de `round(kcal * grams / 100)` ile hesaplanıyor.
- Korumalı nutrition endpoint'leri çalışıyor: `GET/POST /api/v1/nutrition-entries`, `GET/PATCH/DELETE /api/v1/nutrition-entries/:entryId`.
- Nutrition service note-only, calorie-only ve karma kaydı kabul ediyor; bilinmeyen kaloriyi `NULL`, bilinçli sıfırı `0` olarak koruyor ve başka kullanıcı kaydını 404 ile izole ediyor.
- `GET /api/v1/today?date=YYYY-MM-DD` ayrı Today router'ında activity + planning + nutrition servislerini birleştiren Today v3 response'u döndürüyor.
- Host-only HTTP-only/SameSite cookie, exact trusted origin, credential CORS ve CSRF kontrolleri aktif; production'da Secure cookie, güçlü secret/origin ve `/api/v1` için varsayılan 300 istek/60 saniye IP rate limit zorunlu.
- Migration sonrasında metadata'ya şema sürümü yazılıyor; readiness eski/eksik şemayı `pending`, uygulamadan yeni şemayı `incompatible`, eşit şemayı `applied` olarak raporluyor.
- `pnpm db:backup [hedef]` SQLite online backup + integrity + metadata üretir. `pnpm db:restore <kaynak> <temiz-hedef>` mevcut hedefi ezmeden integrity ve şema eşitliğini doğrular.
- Kritik activity/nutrition/week index'leri query plan testli; ikinci writer busy timeout'u aştığında öngörülebilir `SQLITE_BUSY` davranışı testli.
- Production güvenlik smoke'u rate/body/CORS/cookie/Helmet davranışlarını; log testi request body'nin kayda girmediğini kapsıyor.
- Production API image'ı Node 22 slim runtime'da UID/GID `10001` non-root kullanıcıyla çalışıyor; healthcheck gerçek `/api/v1/system/ready` endpoint'ini okuyor.
- Compose API portunu host'a yayınlamıyor; `/data` volume yalnız migration/API tarafından kullanılıyor ve tek seferlik migration servisi başarıyla bitmeden API başlamıyor.
- Production env doğrulaması placeholder auth secret'ını ve loopback dışındaki HTTP origin'lerini reddediyor. Runtime `read_only`, `no-new-privileges`, capability drop ve sınırlı `tmpfs` ile harden edildi.
- (Klasör taşımasından önceki sonuç, yeni düzende tekrarlanmadı) `pnpm deploy:smoke` gerçek Linux container'ında schema v5 migration, auth/session, activity kalıcılığı, restart, online backup ve temiz restore akışında geçiyor.
- `pnpm audit --prod` 2026-08-12 tarihinde bilinen açık vermiyor; eski transitive esbuild, pnpm override ile yamalı sürüme sabitlendi.
- API testleri gerçek geçici SQLite ve gerçek HTTP portlarıyla açık ve kapalı kayıt, operatör kullanıcı yönetimi, preference, auth, CRUD, katalog FTS araması, atomik öğün/kalori hesabı, Today v3, backup/restore, schema, query/busy, güvenlik, sahiplik ve DST davranışını kapsıyor.

## Kararlaştırılmış yön

- HTTP sunucusu Express.js olacaktır.
- Kimlik ve oturum yönetiminde Better Auth kullanılacaktır.
- Kalıcı veri tek instance için SQLite üzerinde tutulacaktır.
- Veritabanı dosyasına yalnızca backend erişecektir.
- Typed query ve migration katmanı Drizzle olacaktır; kaynak [[70 Kararlar/ADR-0007 - SQLite Erişim ve Migration Katmanı|ADR-0007]].
- Runtime contract kaynağı `@ohhike/contracts` Zod şemalarıdır; kaynak [[70 Kararlar/ADR-0008 - Contract ve Kalite Kapıları|ADR-0008]].
- Express ESM, app factory/process entry ve Better Auth route sırası [[70 Kararlar/ADR-0009 - API Runtime ve Process Sınırı|ADR-0009]] ile kilitlendi.

## Operasyon sınırı

- Production startup migration'ı kendiliğinden çalıştırmaz; deploy öncesi `pnpm db:migrate` açıkça çağrılır.
- `WEB_ORIGIN` production'da zorunlu, local geliştirmede `http://127.0.0.1:5173` varsayılanıdır.
- SQLite dosya yolu server-only'dir ve web bundle'ına girmez.
- Better Auth/Drizzle ve cookie topolojisi [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010]] ile kesinleşti.
- Backup/restore ve migration uygulama politikası [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014]] ile kilitlendi.

## Sıradaki

[[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]]: mobil istemci için oturum taşıma (Faz 3), satın alma hakkı (Faz 5), hesap silme, parola sıfırlama ve e-posta doğrulama (Faz 6).

Her feature'da API önce gerçek SQLite üzerinde en küçük happy path'i açar. Web bu servise bağlandıktan sonra validation, sahiplik, hata state'leri ve erişilebilirlik iki hatta paralel tamamlanır.

Karar kaynakları: [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010]], [[70 Kararlar/ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği|ADR-0011]], [[70 Kararlar/ADR-0012 - Haftalık Plan Local Date Semantiği|ADR-0012]], [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013]], [[70 Kararlar/ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli|ADR-0015]], [[70 Kararlar/ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi|ADR-0016]], [[70 Kararlar/ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği|ADR-0017]].
