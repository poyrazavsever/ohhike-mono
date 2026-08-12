# Security Policy

## Supported versions

Ohhike henüz `1.0` öncesindedir. Güvenlik düzeltmeleri yalnız en güncel yayınlanmış minor sürüme uygulanır. Eski image tag'leri güvenlik güncellemesi almayabilir.

## Güvenlik açığı bildirme

Lütfen güvenlik açıkları için public issue açma. GitHub repository sayfasındaki **Security → Report a vulnerability** akışını kullanarak private security advisory gönder.

Rapora mümkünse şunları ekle:

- Etkilenen commit veya image tag'i
- Kurulum topolojisi ve ilgili environment ayarları; secret değerlerini çıkar
- Yeniden üretme adımları veya güvenli proof of concept
- Beklenen ve gözlenen etki
- Varsa önerilen düzeltme

Rapor alındığında kapsam ve etki doğrulanır; düzeltme hazır olduğunda sürümlenmiş release ve güvenlik notu yayımlanır. Açık koordinasyon tamamlanmadan ayrıntıları public paylaşmamanı rica ederiz.

## Operatör sorumlulukları

- Production Web App'i HTTPS arkasında çalıştır.
- Güçlü ve instance'a özel `BETTER_AUTH_SECRET` kullan.
- SQLite volume ve yedeklerine yalnız gerekli sistem kullanıcısının erişmesini sağla.
- Signup ihtiyacı bittikten sonra `SIGN_UP_ENABLED=false` seçeneğini değerlendir.
- Sabit image tag'i kullan; upgrade öncesinde doğrulanmış yedek al.
- Reverse proxy ve host işletim sisteminin güvenlik güncellemelerini takip et.
- `TRUST_PROXY` değerini gerçek proxy hop sayısıyla sınırla; geniş veya doğrulanmamış güven zinciri kullanma.

Ohhike tıbbi bir ürün değildir ve acil sağlık verisi sistemi olarak kullanılmamalıdır.
