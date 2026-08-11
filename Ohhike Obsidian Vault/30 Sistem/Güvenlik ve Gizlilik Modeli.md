---
id: sistem-guvenlik-gizlilik
baslik: Güvenlik ve Gizlilik Modeli
tip: sistem
durum: planlandi
alan: sistem
guncellenme: 2026-08-11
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
