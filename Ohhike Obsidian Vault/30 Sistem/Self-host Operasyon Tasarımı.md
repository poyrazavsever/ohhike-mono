---
id: sistem-self-host-operasyon
baslik: Self-host Operasyon Tasarımı
tip: sistem
durum: aktif
alan: platform
guncellenme: 2026-12-31
ozet: Ohhike instance yapılandırma, health, migration, çalışan yedekleme ve geri yükleme sözleşmesini tutar.
---

# Self-host Operasyon Tasarımı

> Self-host ve açık kaynakla ilgili bölümler [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]] ile geçersizdir. Güncel yol: [[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]].

## Operatör hedefi

Teknik bir kullanıcı belgelenmiş örnek yapılandırmayla Ohhike'ı kurabilmeli, verinin nerede olduğunu görebilmeli, health durumunu kontrol edebilmeli ve sürüm yükseltmeden önce yedek alabilmelidir.

## Çalışan dağıtım paketi

- API, Web ve Landing için ayrı OCI image tanımı.
- Açık `migrate → API readiness → Web` sıralı Docker Compose paketi.
- Kalıcı `/data` volume.
- API portunu yayınlamayan aynı-origin Web gateway.
- Yalnız localhost'a bind edilen Web/Landing portları ve örnek Caddy HTTPS yapılandırması.
- Non-root, read-only ve healthcheck'li runtime container'ları.

Platforma özgü Helm/Kubernetes paketi MVP değildir.

## Yapılandırma sınıfları

| Sınıf | Örnek | Kural |
| --- | --- | --- |
| Zorunlu secret | auth secret | Startup'ta uzunluk/varlık doğrulanır, loglanmaz. |
| Public URL | web/API origin | Cookie, callback ve CORS için tek canonical değer. |
| Veri | database path | Varsayılan `/data/ohhike.sqlite`, yazılabilirlik startup'ta kontrol edilir. |
| Ağ | port, trusted proxy | Güvenli varsayılan; proxy davranışı belgeli. |
| Kayıt | log level | Varsayılan info, secret/body redaction. |
| Kayıt politikası | signup açık/kapalı | Instance sahibinin kontrolünde. |

Gerçek env adları `.env.example` kaynak gerçekliğindedir. Faz 7 itibarıyla `RATE_LIMIT_MAX` ve `RATE_LIMIT_WINDOW_SECONDS` production API limitini yapılandırır.

Self-host instance ayarları `.env.selfhost.example` kaynağındadır. `pnpm selfhost:init`, instance'a özel random secret içeren `.env.selfhost` dosyasını oluşturur ve mevcut dosyayı ezmez.

Public production `WEB_ORIGIN` HTTPS olmak zorundadır; HTTP yalnız localhost/loopback release provasında kabul edilir. Örnek `TRUST_PROXY=2`, `Caddy → Web nginx → API` zincirine özeldir; farklı topoloji gerçek hop sayısıyla sınırlandırılır.

## Health modeli

- **Liveness:** process cevap veriyor; DB sorgusu gibi pahalı bağımlılık içermez.
- **Readiness:** DB açılabiliyor, migration sürümü uygun ve gerekli yapılandırma geçerli.
- Readiness `schemaVersion` ve `expectedSchemaVersion` taşır; eksik/eski sürüm `pending`, uygulamadan yeni sürüm `incompatible` olur.
- Health yanıtı secret, dosya sistemi ayrıntısı veya kullanıcı sayısı sızdırmaz.

## Veri yolları

```text
/data/
  ohhike.sqlite
  ohhike.sqlite-wal
  ohhike.sqlite-shm
  backups/          # otomatik olmak zorunda değil
```

Host volume bütün SQLite yan dosyalarını kapsar. Yalnızca ana `.sqlite` dosyasını çalışan process sırasında kopyalamak güvenli yedek yöntemi sayılmaz.

## Yedekleme

- `pnpm db:backup [hedef]` SQLite online backup API'sini kullanır.
- Yedek metadata'sı uygulama ve schema sürümünü taşır.
- Operatöre şifreleme ve uzak kopya sorumluluğu açıkça anlatılır.
- Backup başarılı mesajı dosyanın oluşması, `PRAGMA integrity_check` ve şema sürümü kontrolü sonrası verilir; `.metadata.json` sidecar'ı oluşur.
- Otomatik retention MVP sonrası olabilir; manuel komut P0'dır.

## Geri yükleme

1. Uyumlu uygulama sürümünü belirle.
2. API yazmalarını durdur.
3. Mevcut veri dizinini koruyarak ayır.
4. Yedeği doğrula ve hedef yola getir.
5. Uygulamayı başlat; readiness ve migration kontrolü.
6. Örnek kullanıcı verisini doğrula.

Geri yükleme release öncesi temiz ortamda prova edilmedikçe belgelenmiş sayılmaz.

Çalışan komut `pnpm db:restore <yedek> <temiz-hedef>` biçimindedir. Var olan hedefi ezmez ve yalnız uygulamayla eşit şema sürümünü kabul eder. Ayrıntılı sıra [[50 Rehberler/Rehber - SQLite Yedekleme ve Geri Yükleme|SQLite Yedekleme ve Geri Yükleme Rehberi]] içindedir.

`pnpm selfhost:smoke`, geçici Compose projesinde migration, signup/session, gerçek activity yazımı, restart kalıcılığı, online backup ve temiz hedef restore akışını birlikte doğrular. 2026-08-12 release provası gerçek Linux/arm64 container'larda geçmiştir.

## Upgrade

- Image tag sabitlenebilir olmalı; yalnızca `latest` tavsiye edilmez.
- Release notu migration, config ve breaking değişikliği açıklar.
- Upgrade sırası: release notu → yedek → image çek → migration/start → readiness → smoke.
- Migration startup'ta örtük değildir; API başlamadan `pnpm db:migrate` açıkça çalıştırılır.
- Otomatik geri dönüş migration geri uyumluluğu yoksa vaat edilmez.

## İlk kullanıcı ve kayıt

Public instance'da sınırsız açık signup güvenli varsayılan değildir. Aday modeller:

1. İlk kullanıcı admin, ardından signup kapanır.
2. Environment ile signup açık/kapalı.
3. Invite-only.

Ürün ve Better Auth spike'ı sonrası ayrı karar gerekir.

Karar kaynakları: [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014]], [[70 Kararlar/ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi|ADR-0016]]. Operatör akışı [[50 Rehberler/Rehber - Self-host Yayını|Self-host Yayını Rehberi]] içindedir.
