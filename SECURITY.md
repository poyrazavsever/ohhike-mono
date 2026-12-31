# Güvenlik

Ohhike kapalı kaynaklı bir üründür ve henüz `1.0` öncesindedir.

- Güvenlik açığı ayrıntısını herkese açık bir yerde paylaşma; doğrudan ürün sahibine ilet. Rapora etkilenen sürümü, yeniden üretme adımlarını ve gözlenen etkiyi ekle, secret değerlerini çıkar.
- Production yalnız HTTPS arkasında çalışır ve güçlü, ortama özel `BETTER_AUTH_SECRET` kullanır.
- `OPERATOR_USER_IDS` yalnız gerçekten kullanıcı yönetecek hesapları içerir.
- SQLite volume'una ve yedeklere yalnız gerekli sistem kullanıcısı erişir.
- `TRUST_PROXY` gerçek proxy sayısıyla sınırlanır.
- Her güncellemeden önce doğrulanmış yedek alınır.

Ohhike tıbbi bir ürün değildir ve acil sağlık verisi sistemi olarak kullanılmamalıdır.
