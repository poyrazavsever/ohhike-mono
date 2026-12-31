# Ohhike dağıtımı

Bu klasör yalnız Ohhike'ın kendi sunucusu içindir; müşteriye sunulan bir kurulum paketi değildir. Image'lar sunucuda kaynak koddan oluşturulur, hiçbir registry'ye gönderilmez.

| Dosya                          | Görev                                                                   |
| ------------------------------ | ----------------------------------------------------------------------- |
| `compose.yml`                  | `migrate`, `api`, `web`, `landing` servisleri ve `ohhike-data` volume'u |
| `*.Dockerfile`, `*.nginx.conf` | Image ve gateway tanımları                                              |
| `.env.example`                 | Ortam değişkeni şablonu                                                 |
| `Caddyfile.example`            | HTTPS reverse proxy örneği                                              |
| `RELEASE_CHECKLIST.md`         | Sürüm öncesi kontrol listesi                                            |

Komutlar repo kökünden çalıştırılır.

## İlk kurulum

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm deploy:init
```

`deploy:init`, rastgele auth secret içeren `deploy/.env` dosyasını oluşturur ve var olan dosyayı ezmez. Bu dosya Git'e girmez. Yayından önce şu değerleri gerçek HTTPS adreslerle değiştir:

```dotenv
WEB_ORIGIN=https://app.ohhike.com
LANDING_ORIGIN=https://ohhike.com
APP_SITE_URL=https://app.ohhike.com
OHHIKE_IMAGE_TAG=v0.1.0
```

`WEB_ORIGIN`, tarayıcının gördüğü adresle birebir aynı olmalıdır. `TRUST_PROXY=2`, `Caddy → Web nginx → API` zinciridir; Web nginx tek proxy ise `1` yap.

```bash
pnpm deploy:config
pnpm deploy:build
pnpm deploy:up
```

API dışarıya port açmaz; Web gateway `/api` isteklerini ona iletir. Web `127.0.0.1:8080`, site `127.0.0.1:8081` adresinde dinler; HTTPS'i reverse proxy sağlar.

### Dokploy

Compose path alanına `./deploy/compose.yml` yaz. `landing` servisini site alan adına, `web` servisini uygulama alan adına, ikisini de `8080` portuyla bağla. `api` ve `migrate` alan adı almaz.

## Kayıt ve operatörler

Kayıt herkese açıktır. `SIGN_UP_ENABLED=false` yeni kaydı kapatır. Kullanıcı yönetimi yalnız `OPERATOR_USER_IDS` listesindeki hesaplara açılır; ilk kaydolan hesap yetki kazanmaz. Hesap kimliği `/api/v1/me` yanıtındaki `user.id` değeridir.

## Sağlık ve log

```bash
pnpm deploy:logs
curl --fail http://127.0.0.1:8080/api/v1/system/ready
```

## Yedekleme ve geri yükleme

```bash
pnpm deploy:backup
docker compose --file deploy/compose.yml --env-file deploy/.env cp api:/data/backups ./backups
```

Yedeği sunucu dışında, şifreli olarak sakla. Geri yükleme mevcut dosyayı ezmez:

```bash
docker compose --file deploy/compose.yml --env-file deploy/.env stop api
pnpm deploy:restore /data/backups/ohhike-backup.sqlite /data/restored.sqlite
```

Doğrulamadan sonra `DATABASE_PATH` değerini yeni dosyaya yönlendir ve API'yi başlat.

## Güncelleme ve durdurma

Önce yedek al, sonra yeni sürümü çek ve `OHHIKE_IMAGE_TAG` değerini değiştirip `pnpm deploy:build` ile `pnpm deploy:up` çalıştır. Migration geri alınmaz; geri dönüş için önceki yedek gerekir.

`pnpm deploy:down` container'ları kaldırır, veriyi silmez.

## Deploy smoke

```bash
pnpm deploy:smoke
```

Geçici bir Compose projesinde build, migration, kayıt, aktivite yazma, yedekleme, geri yükleme ve yeniden başlatmayı dener; sonunda yalnız kendi oluşturduğu projeyi siler.
