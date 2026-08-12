---
id: adr-0010-better-auth-oturum-cookie-topolojisi
baslik: ADR-0010 - Better Auth Oturum ve Cookie Topolojisi
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-11
ozet: Better Auth şemasını, Express route sırasını, same-origin cookie politikasını ve uygulama sahiplik bağlamını kaydeder.
---

# ADR-0010 - Better Auth Oturum ve Cookie Topolojisi

## Bağlam

Ohhike web kullanıcısını gerçek SQLite kaydı ve yenilenebilir HTTP-only session ile tanımalıdır. Self-host kurulumunda web ile API aynı public origin altında sunulabilmeli; local Vite proxy de aynı topolojiyi taklit etmelidir. Better Auth handler'ının body okuma, origin ve cookie davranışı uygulamanın genel Express middleware zinciriyle çakışmamalıdır.

## Karar

- Better Auth `1.6.x`, resmi Drizzle adapter ve email/parola provider ile kullanılır.
- Core `user`, `session`, `account`, `verification` şeması kurulu CLI sürümünden `auth:generate` ile üretilir; SQL değişikliği Ohhike'ın Drizzle migration geçmişine girer.
- Express 5 catch-all handler'ı `/api/auth/*splat` yolunda ve `express.json()` middleware'inden önce mount edilir. Uygulama contract'lı kimlik görünümü ayrı olarak `GET /api/v1/me` yolundadır.
- Tarayıcı localde Vite `/api` proxy'si, production'da reverse proxy aracılığıyla auth endpoint'ini web ile aynı public origin altında kullanır. Ayrı public origin ancak açık `VITE_AUTH_BASE_URL` yapılandırmasıyla seçilir.
- Cookie prefix'i `ohhike`; cookie host-only, HTTP-only ve `SameSite=Lax` kalır. Production cookie'si `Secure` olmak zorundadır. CSRF/origin kontrolleri kapatılmaz.
- `WEB_ORIGIN` hem Express credential CORS allowlist'i hem Better Auth `trustedOrigins` kaynağıdır. Production'da origin ve en az 32 karakter `BETTER_AUTH_SECRET` olmadan startup reddedilir.
- Session süresi 7 gün, kullanımla yenileme eşiği 1 gündür. Production'da Better Auth rate limit etkin; local/testte deterministik geliştirme ve test için kapalıdır.
- Domain route'ları session cookie'yi kendisi ayrıştırmaz. Ortak auth helper Better Auth session'ını doğrular, kararlı `AUTH_REQUIRED` hatası üretir ve sahiplik için `user.id` sağlar.
- `user_preferences` satırı ilk `/me` okumasında idempotent oluşur. Tema `system`, timezone instance `DEFAULT_TIMEZONE` değeridir.

## Sonuçlar

- Signup sonrası otomatik login, refresh ve logout tek gerçek session tablosuyla çalışır.
- Protected web route session sonucu bilinmeden domain içeriği göstermez.
- Auth handler'ının kendi hata zarfı istemcide kodla Türkçe metne çevrilir; Ohhike `/api/v1` endpoint'leri ortak `{ error }` zarfını korur.
- Mobile session taşıma ve secure storage davranışı mobile fazında ayrı karar ister; web cookie'si doğrudan mobile varsayımı yapmaz.

## Alternatifler

- Uygulamanın kendi parola/session sistemini yazmak: bağımlılığı azaltır fakat parola hash, CSRF, cookie ve session yenileme riskini proje içine taşır.
- Token'ı localStorage'da tutmak: istemci kurulumu basittir fakat XSS etkisini büyütür ve mevcut same-origin web topolojisinde gereksizdir.
- Preference alanlarını Better Auth `user` tablosuna eklemek: daha az tablo getirir fakat domain tercihlerini auth şeması ve CLI yaşam döngüsüne gereksiz bağlar.

## İlişkili kaynaklar

- [[70 Kararlar/ADR-0007 - SQLite Erişim ve Migration Katmanı|ADR-0007]]
- [[70 Kararlar/ADR-0009 - API Runtime ve Process Sınırı|ADR-0009]]
- [[30 Sistem/Güvenlik ve Gizlilik Modeli|Güvenlik ve Gizlilik Modeli]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
