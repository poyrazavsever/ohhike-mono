# Ohhike self-host rehberi

Bu rehber, sürümlenmiş Ohhike API, Web ve Landing container'larını tek bir SQLite volume ile çalıştırır. API host'a açılmaz; Web container'ı `/api` isteklerini aynı origin üzerinden API'ye iletir.

## Gereksinimler

- Docker Engine 26+ ve Docker Compose v2
- En az 1 GB RAM
- Production için iki HTTPS adresi:
  - Web App: örneğin `https://app.example.com`
  - Landing: örneğin `https://ohhike.example.com`

## İlk kurulum

```bash
git clone https://github.com/poyrazavsever/ohhike-mono.git
cd ohhike-mono
corepack enable
pnpm install --frozen-lockfile
pnpm selfhost:init
```

`selfhost:init`, `.env.selfhost` dosyasını 48 byte rastgele auth secret ile ve yalnız sahibi okuyabilecek izinlerle oluşturur. Var olan dosyayı ezmez.

Production öncesi `.env.selfhost` içinde en az şu değerleri değiştir:

```dotenv
WEB_ORIGIN=https://app.example.com
LANDING_ORIGIN=https://ohhike.example.com
APP_SITE_URL=https://app.example.com
OHHIKE_IMAGE_TAG=v0.1.0
```

`WEB_ORIGIN`, tarayıcının gördüğü Web App origin'iyle birebir aynı olmalıdır. Production auth cookie'si `Secure` olduğu için HTTPS zorunludur. Örnek reverse proxy yapılandırması [docker/Caddyfile.example](../docker/Caddyfile.example) içindedir.

`APP_SITE_URL`, Landing içindeki demo modalının `Devam et` hedefidir. Bu değer public build'e yazılır; secret değildir ve Web App'in dışarıdan erişilen HTTPS adresi olmalıdır.

Örnek `TRUST_PROXY=2` değeri `Caddy → Web nginx → API` zincirini ifade eder. Web nginx'i doğrudan tek proxy olarak kullanıyorsan bunu `1` yap. Farklı bir topolojide proxy hop sayısını körlemesine artırma; gerçek istemci IP'si ve rate limit davranışını doğrula.

## Image oluşturma ve başlatma

Kaynak koddan reproducible image oluşturmak için:

```bash
pnpm selfhost:config
pnpm selfhost:build
pnpm selfhost:up
```

Compose sırası:

1. Tek seferlik `migrate` servisi `/data/ohhike.sqlite` şemasını günceller.
2. Migration başarıyla tamamlanınca API başlar ve readiness kontrolünden geçer.
3. Web gateway API sağlıklı olduktan sonra açılır.
4. Landing bağımsız statik servis olarak açılır.

### Dokploy

Dokploy'da kaynak türü olarak `Docker Compose` seç ve Compose path alanına tam olarak `./compose.yml` yaz. Repository'de `docker-compose.yml` adlı bir dosya yoktur; Dokploy varsayılanı olan `./docker-compose.yml` bırakılırsa deploy `Compose file not found` ile durur. Docker Stack kullanma; bu kaynak kurulumundaki `build` ve servis başlangıç sırası Compose tarafından yürütülür.

Domain eşlemesi:

- `landing`, container port `8080` → `https://ohhike.com`
- `web`, container port `8080` → `https://app.ohhike.com`
- `api` ve `migrate` public domain almaz.

Dokploy Environment alanındaki `WEB_ORIGIN`, `LANDING_ORIGIN` ve `APP_SITE_URL` değerleri bu adreslerle birebir aynı ve sondaki `/` olmadan yazılır. Named `ohhike-data` volume deploy'lar arasında korunur.

Varsayılan host binding'i yalnız `127.0.0.1` üzerindedir:

- Web: `127.0.0.1:8080`
- Landing: `127.0.0.1:8081`

İnternete doğrudan bu portları açmak yerine Caddy, Traefik veya nginx üzerinden HTTPS terminate et.

## İlk kullanıcı ve kayıt politikası

İlk hesabı Web App içindeki `/auth/sign-up` sayfasından oluştur. Bu hesap instance sahibi olur ve başarılı kayıttan sonra public kayıt otomatik kapanır. `SIGN_UP_ENABLED=true` mevcut kullanıcı varken kaydı yeniden açmaz.

Sonraki hesapları owner oturumuyla `Ayarlar → Kullanıcılar` sayfasından oluştur. Yeni kullanıcı kendi e-posta ve parolasıyla giriş yapar; verileri diğer hesaplardan ayrı tutulur.

Temiz instance'da web üzerinden bootstrap kaydını tamamen engellemek için deploy öncesinde:

```dotenv
SIGN_UP_ENABLED=false
```

## Health ve log

```bash
docker compose --env-file .env.selfhost ps
pnpm selfhost:logs
curl --fail http://127.0.0.1:8080/healthz
curl --fail http://127.0.0.1:8080/api/v1/system/ready
```

Readiness, SQLite bağlantısını ve migration sürümünü kontrol eder. Secret, dosya yolu veya kullanıcı sayısı döndürmez.

## Yedekleme

API çalışırken SQLite online backup almak güvenlidir:

```bash
pnpm selfhost:backup
```

Varsayılan çıktı, volume içindeki `/data/backups/` dizinine yazılır ve yanında şema sürümü taşıyan `.metadata.json` oluşur. Host'a kopyalamak için önce volume/container yolunu doğrula, ardından örneğin:

```bash
docker compose --env-file .env.selfhost cp api:/data/backups ./backups
```

Yedekleri instance dışında şifreli ikinci bir konumda tutmak operatörün sorumluluğudur.

## Geri yükleme

Restore mevcut hedefi asla ezmez. Önce API yazmalarını durdur:

```bash
docker compose --env-file .env.selfhost stop api
pnpm selfhost:restore -- /data/backups/ohhike-backup.sqlite /data/restored.sqlite
```

Restore bütünlük ve şema sürümü kontrolünden geçer. Doğrulama sonrasında `.env.selfhost` içindeki `DATABASE_PATH` değerini yeni dosyaya yönlendirmek için compose override kullan veya doğrulanmış dosyayı bakım penceresinde ana hedef olarak konumlandır. Eski veritabanını silmeden önce yeni dosyayla readiness ve örnek kullanıcı verisini kontrol et.

## Upgrade

`latest` yerine sabit sürüm kullan:

```dotenv
OHHIKE_IMAGE_TAG=v0.2.0
```

Upgrade sırası:

1. Release notunu ve config değişikliklerini oku.
2. `pnpm selfhost:backup` çalıştır ve yedeği host dışına kopyala.
3. Yeni tag'i `.env.selfhost` içine yaz.
4. `docker compose --env-file .env.selfhost pull` veya kaynak checkout'ta `pnpm selfhost:build` çalıştır.
5. `pnpm selfhost:up` ile migration → API → Web sırasını yürüt.
6. Readiness ve kritik kullanıcı akışlarını doğrula.

Migration downgrade otomatik değildir. Geri dönüş, önceki image ile uyumlu ve upgrade öncesinde alınmış yedeği gerektirir.

## Durdurma

```bash
pnpm selfhost:down
```

Bu komut container ve network'ü kaldırır, SQLite volume'unu silmez. Veriyi de kaldıran `docker compose down --volumes` komutunu yalnız instance'ı bilinçli olarak yok ederken kullan.

## Release smoke

Temiz ve geçici bir Compose projesinde image build, migration, readiness, signup, activity yazma, restart kalıcılığı, backup ve restore akışını doğrulamak için:

```bash
pnpm selfhost:smoke
```

Smoke tamamlanınca yalnız kendisinin oluşturduğu proje ve volume'u kaldırır. Hata incelemesi için `pnpm selfhost:smoke -- --keep` kullanılabilir.
