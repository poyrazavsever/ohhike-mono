---
id: sistem-guvenlik-gizlilik
baslik: Güvenlik ve Gizlilik Modeli
tip: sistem
durum: aktif
alan: sistem
guncellenme: 2026-08-12
ozet: MVP için korunacak varlıkları, güven sınırlarını, temel tehditleri ve zorunlu kontrolleri tanımlar.
---

# Güvenlik ve Gizlilik Modeli

## Korunan varlıklar

- Parola kimlik bilgileri, session ve auth secret'ları.
- Aktivite, beslenme ve plan kayıtları.
- Kullanıcı kimliği, e-posta ve tercihleri.
- SQLite dosyası ve yedekleri.
- Instance URL ve operasyon yapılandırması.

## Güven sınırları

- Tarayıcı ve mobile input güvenilmezdir.
- Reverse proxy header'ları yalnızca trusted proxy doğru yapılandırılmışsa güvenilir.
- Container içi dosya sistemi kalıcı volume dışında geçicidir.
- Aynı instance içindeki kullanıcılar birbirine güvenilir kabul edilmez.
- Instance operatörü teknik olarak veritabanına erişebilir; uçtan uca şifreleme MVP iddiası değildir.

## Temel tehditler ve kontroller

| Tehdit | Kontrol |
| --- | --- |
| IDOR / başka kullanıcı verisi | Her repository sorgusunda user ownership; entegrasyon testi. |
| Session çalınması | Secure/HTTP-only cookie veya platform secure storage; TLS; kısa ve belgeli yaşam döngüsü. |
| CSRF | SameSite/origin politikası ve Better Auth önerilen koruması. |
| Brute force | Auth endpoint rate limit ve genel hata mesajı. |
| Yetkisiz instance kaydı | Public signup yalnızca boş veritabanında; sonraki hesaplar yalnızca ilk kullanıcı/owner tarafından oluşturulur. |
| SQL injection | Parametreli sorgu/query builder; kullanıcı girdisiyle SQL birleştirmeme. |
| XSS | React escaping, rich HTML kabul etmeme, CSP aday kontrolü. |
| Secret sızıntısı | Env doğrulama, log redaction, `.env` gitignore. |
| Zararlı instance URL | Mobile'da URL doğrulama; gelecekte server-side fetch olursa SSRF koruması. |
| Yedek sızıntısı | Dosya izinleri ve operatöre şifreleme rehberi. |
| Eski sürüm | Sürüm bilgisi ve açık upgrade dokümantasyonu. |

## Gizlilik varsayılanları

- Merkezi telemetry kapalı/yok.
- Sağlık notu ve request body loglanmaz.
- Gerekmeyen veri istenmez; GPS konumu MVP'de toplanmaz.
- Silme ve export davranışı kullanıcıya açık anlatılır.
- Üçüncü taraf font/asset çağrısı self-host web runtime'ında zorunlu değildir; fontlar bundle edilir.

## Güvenlik release kapısı

- Auth ve sahiplik negatif testleri.
- Production config'te zayıf/eksik secret ile startup reddi.
- CORS/cookie/TLS topolojisi smoke testi.
- Dependency güvenlik taraması ve kritik bulgu değerlendirmesi.
- Log örneklerinde token, e-posta tercihe göre maskeli ve sağlık içeriği yok.
- Backup dosyası ve DB host izinleri belgeli.

## Faz 3 uygulama durumu

- Better Auth session cookie HTTP-only ve SameSite=Lax; production'da Secure'dür.
- Exact `WEB_ORIGIN`, credential CORS ve Better Auth trusted origin birlikte uygulanır; CSRF/origin kontrolleri kapatılmaz.
- Production eksik/zayıf `BETTER_AUTH_SECRET` veya origin ile başlamaz.
- Production auth rate limit etkin; email/parola endpoint'lerinin kütüphane özel limitleri korunur.
- Gerçek SQLite testleri yanlış origin, iki kullanıcı, logout sonrası eski session ve kapalı signup negatiflerini kapsar.
- Domain IDOR testleri Faz 4 repository'leriyle başlar; auth context artık her korumalı route'a doğrulanmış `user.id` sağlar.

Karar kaynağı: [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010]].

## Faz 4 uygulama durumu

- Activity repository bütün get/list/update/delete sorgularında `userId` koşulu ister.
- Başkasına ait activity ID'si okuma ve silmede `404 ACTIVITY_NOT_FOUND` davranışıyla izole edilir.
- Activity tablo constraint'leri duration, distance, kind/customKind ve not uzunluğu için DB seviyesinde ikinci savunma katmanı sağlar.
- Today endpoint'i istemciden `from/to` almaz; kullanıcının server-side preference timezone'u ile yerel gün aralığını hesaplar.
- Activity API testleri iki kullanıcı, invalid input, DB constraint ve DST günü negatif/pozitif senaryolarını gerçek SQLite üzerinde kapsar.

Karar kaynağı: [[70 Kararlar/ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği|ADR-0011]].

## Faz 5 uygulama durumu

- Planning repository bütün week ve plan item sorgularında `userId` sahipliğini uygular.
- Başkasına ait plan item ID'si güncelleme, tamamlama, taşıma ve silmede `404 PLAN_ITEM_NOT_FOUND` davranışıyla izole edilir.
- Plan item tablo constraint'leri category, title, target, position ve localDate biçimi için DB seviyesinde ikinci savunma katmanı sağlar.
- Week read Pazartesi weekStart ister; hafta dışı move service katmanında reddedilir.
- Planning API testleri iki kullanıcı, invalid weekStart, hafta dışı move, complete UTC ve Today v2 yansımasını gerçek SQLite üzerinde kapsar.

Karar kaynağı: [[70 Kararlar/ADR-0012 - Haftalık Plan Local Date Semantiği|ADR-0012]].

## Faz 6 uygulama durumu

- Nutrition repository get/list/update/delete sorgularında `userId` sahipliğini zorunlu uygular; başka kullanıcı ID'si `404 NUTRITION_ENTRY_NOT_FOUND` ile izole edilir.
- Nutrition tablo constraint'leri localDate biçimi, meal type, kalori aralığı, not uzunluğu ve note-veya-calorie zorunluluğu için ikinci savunma katmanıdır.
- Beslenme notları request body loglarına alınmaz; Today router'ı domain servislerini kullanır ve istemciden `userId` kabul etmez.
- Gerçek SQLite testleri note-only/calorie-only, invalid içerik, doğrudan DB constraint, iki kullanıcı sahipliği ve Today v3 kısmi domain boşluğunu kapsar.

Karar kaynağı: [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013]].

## Besin kataloğu ve öğün uygulama durumu

- Katalog dosyası server-only kalır; web'e toplu JSON veya dosya yolu dönmez. Arama endpoint'i auth ve global rate limit arkasındadır, query/limit contract ile sınırlanır.
- İstemciden kalori, snapshot adı veya emoji kabul edilmez; yalnız katalog ID ve `1..5000` gram alınır. Kalori backend'de hesaplanır.
- Öğün liste/sil sorguları doğrulanmış session `userId` koşuluyla çalışır; başka kullanıcı kimliği 404 ile izole edilir.
- Meal ve item yazımı tek transaction'dır; FK, unique ve CHECK constraint'leri kısmi/geçersiz kayda ikinci savunma katmanıdır.

Karar kaynağı: [[70 Kararlar/ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli|ADR-0015]].

## Faz 7 uygulama durumu

- Production `/api/v1` istekleri IP başına yapılandırılabilir sabit pencere rate limit'i taşır; limit ve kalan istek response header'larında, aşım `429 REQUEST_RATE_LIMITED` ve `Retry-After` ile görünür.
- Body limit, exact CORS, Helmet header'ları, trusted proxy, Better Auth cookie/origin/CSRF ve güçlü secret kontrolleri production-benzeri integration testinde birlikte doğrulanır.
- Readiness şema sürümünü path veya secret sızdırmadan `pending/applied/incompatible` olarak raporlar.
- Online backup integrity ve şema kontrolünden geçer; restore mevcut hedefi ezmez. Yedek gizliliği operatör sorumluluğu olarak rehberde açık yazılıdır.
- Request body ve sağlık notu structured log'a girmez; bilinmeyen server hatası yalnız güvenli request/code/status bağlamı taşır.
- `pnpm audit --prod` bilinen açık vermiyor; eski transitive esbuild yamalı sürüme override edilmiştir.

Karar kaynağı: [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014]].

## Bootstrap ve kullanıcı yönetimi durumu

- `SIGN_UP_ENABLED` açık olsa bile public signup ilk başarılı hesapla kapanır; aynı process içindeki eş zamanlı ilk kayıtlar sıralanır.
- Instance sahibi veritabanındaki ilk Better Auth kullanıcısıdır. Kullanıcı listeleme ve oluşturma endpoint'leri session'a ek olarak bu sahipliği backend'de doğrular.
- Yeni hesap Better Auth ile hash'lenir fakat oluşturma işlemi yeni kullanıcı adına session bırakmaz; owner session'ı korunur.
- Owner olmayan kullanıcının arayüz kabiliyeti gizlenir, fakat asıl yetki kontrolü `403 USER_MANAGEMENT_FORBIDDEN` ile API'dedir.

Karar kaynağı: [[70 Kararlar/ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği|ADR-0017]].
