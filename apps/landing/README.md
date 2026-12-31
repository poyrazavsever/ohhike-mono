# @ohhike/landing

Ohhike'ın React tabanlı tanıtım ve self-hosting yönlendirme sitesi için ayrılmış uygulama alanı.

## Çalıştırma

Repo kökünden:

```bash
pnpm dev:landing
pnpm build:landing
pnpm test:landing
pnpm --filter @ohhike/landing preview
```

Geliştirme sunucusu varsayılan olarak `http://127.0.0.1:5174`, production preview ise `http://127.0.0.1:4174` adresinde açılır.

## Yapılandırma

- `VITE_LANDING_SITE_URL`: canonical ve paylaşım URL'si. Tanımlı değilse canonical üretilmez.
- `VITE_APP_URL`: ürün uygulaması CTA hedefi. Tanımlı değilse ilgili CTA render edilmez.
- `VITE_APP_SITE_URL`: demo modalındaki `Devam et` hedefi. Geçerli bir HTTP(S) URL değilse devam eylemi devre dışı kalır.
- `VITE_REPOSITORY_URL`: kaynak kod CTA hedefi. Varsayılanı mevcut GitHub remote'udur.

Production build, geçerli `VITE_LANDING_SITE_URL` verildiğinde canonical/OG URL'lerini, `robots.txt` sitemap referansını ve `sitemap.xml` dosyasını aynı public URL'den üretir. URL tanımsızsa yanlış domain içeren sitemap üretilmez.

Tarayıcı bundle'ına yalnız `VITE_` ile başlayan public değerler girer; secret eklenmez.

## Sınırlar

- Landing, `apps/web` kaynak kodunu import etmez.
- Görsel ve renk dili `@ohhike/design-tokens` ile `@ohhike/ui` üzerinden paylaşılır.
- Ürün ekran görüntüleri sonraki fazda çalışan Web + API üzerinden alınır; mock ürün ekranı kullanılmaz.

Güncel kaynak: `Ohhike Obsidian Vault/40 Durum/Landing Durumu.md`.
