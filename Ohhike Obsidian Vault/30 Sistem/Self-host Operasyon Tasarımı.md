---
id: sistem-self-host-operasyon
baslik: Self-host Operasyon Tasarımı
tip: sistem
durum: planlandi
alan: platform
guncellenme: 2026-08-11
ozet: Ohhike instance kurulum, yapılandırma, volume, health, yedekleme ve yükseltme sözleşmesini planlar.
---

# Self-host Operasyon Tasarımı

## Operatör hedefi

Teknik bir kullanıcı belgelenmiş örnek yapılandırmayla Ohhike'ı kurabilmeli, verinin nerede olduğunu görebilmeli, health durumunu kontrol edebilmeli ve sürüm yükseltmeden önce yedek alabilmelidir.

## Önerilen dağıtım paketi

- Sürümlenmiş OCI container image.
- Küçük kurulum için Docker Compose örneği.
- Kalıcı `/data` volume.
- Reverse proxy üzerinden HTTPS.
- İsteğe bağlı aynı stack içinde statik web sunumu.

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

Gerçek env adları backend bootstrap ile kesinleşir ve `.env.example` kaynak gerçekliği olur.

## Health modeli

- **Liveness:** process cevap veriyor; DB sorgusu gibi pahalı bağımlılık içermez.
- **Readiness:** DB açılabiliyor, migration sürümü uygun ve gerekli yapılandırma geçerli.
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

- SQLite online backup API veya doğrulanmış database backup komutu kullanılır.
- Yedek metadata'sı uygulama ve schema sürümünü taşır.
- Operatöre şifreleme ve uzak kopya sorumluluğu açıkça anlatılır.
- Backup başarılı mesajı dosyanın oluşması ve integrity kontrolü sonrası verilir.
- Otomatik retention MVP sonrası olabilir; manuel komut P0'dır.

## Geri yükleme

1. Uyumlu uygulama sürümünü belirle.
2. API yazmalarını durdur.
3. Mevcut veri dizinini koruyarak ayır.
4. Yedeği doğrula ve hedef yola getir.
5. Uygulamayı başlat; readiness ve migration kontrolü.
6. Örnek kullanıcı verisini doğrula.

Geri yükleme release öncesi temiz ortamda prova edilmedikçe belgelenmiş sayılmaz.

## Upgrade

- Image tag sabitlenebilir olmalı; yalnızca `latest` tavsiye edilmez.
- Release notu migration, config ve breaking değişikliği açıklar.
- Upgrade sırası: release notu → yedek → image çek → migration/start → readiness → smoke.
- Otomatik geri dönüş migration geri uyumluluğu yoksa vaat edilmez.

## İlk kullanıcı ve kayıt

Public instance'da sınırsız açık signup güvenli varsayılan değildir. Aday modeller:

1. İlk kullanıcı admin, ardından signup kapanır.
2. Environment ile signup açık/kapalı.
3. Invite-only.

Ürün ve Better Auth spike'ı sonrası ayrı karar gerekir.
