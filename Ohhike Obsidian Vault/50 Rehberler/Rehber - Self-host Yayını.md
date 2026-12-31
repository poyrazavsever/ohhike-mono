---
id: rehber-self-host-yayini
baslik: Rehber - Self-host Yayını
tip: rehber
durum: aktif
alan: platform
guncellenme: 2026-12-31
ozet: Ohhike Docker Compose instance'ını kurma, doğrulama, yükseltme ve durdurma yolunu gösterir.
---

# Rehber - Self-host Yayını

> Ohhike artık yalnız kendi sunucumuzda çalışır ([[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]]). Güncel komutlar `deploy/README.md` dosyasındadır; aşağıdaki `selfhost:*` komutları `deploy:*` oldu.

## Kaynak gerçeklik

Operatöre dönük ayrıntılı ve kopyalanabilir kaynak `deploy/README.md` dosyasıdır. Bu Vault notu bağlam rotasıdır; komutlar değiştiğinde repository rehberi ve bu not aynı turda güncellenir.

## İlk kurulum

```bash
corepack enable
pnpm install --frozen-lockfile
pnpm selfhost:init
```

`.env.selfhost` içinde gerçek HTTPS `WEB_ORIGIN`, `LANDING_ORIGIN` ve sabit `OHHIKE_IMAGE_TAG` tanımlanır. Üretilen secret loglanmaz veya repository'ye eklenmez.

```bash
pnpm selfhost:config
pnpm selfhost:build
pnpm selfhost:up
```

Başlangıç sırası `migrate → API readiness → Web` şeklindedir. Landing API'den bağımsız başlar. Varsayılan Web ve Landing bind adresleri yalnız localhost'tur; public trafik `docker/Caddyfile.example` benzeri HTTPS reverse proxy üzerinden gelir.

## Doğrulama

```bash
curl --fail http://127.0.0.1:8080/healthz
curl --fail http://127.0.0.1:8080/api/v1/system/ready
pnpm selfhost:smoke
```

Release smoke; temiz migration, auth, gerçek domain yazımı, restart kalıcılığı ve backup/restore akışının tamamını geçici volume üzerinde doğrular.

## Operasyon

- Log: `pnpm selfhost:logs`
- Online backup: `pnpm selfhost:backup`
- Temiz hedef restore: `pnpm selfhost:restore -- <kaynak> <hedef>`
- Container'ları durdur: `pnpm selfhost:down`

`selfhost:down` kalıcı volume'ü silmez. Volume silme, instance verisini yok eden ayrı ve bilinçli bir operatör işlemidir.

## Upgrade sırası

1. Release notunu ve config değişikliklerini oku.
2. Online backup al ve instance dışında ikinci kopyasını sakla.
3. Sabit yeni image tag'ine geç.
4. Migration ve servis başlangıcını `pnpm selfhost:up` ile yürüt.
5. Readiness ve kritik gerçek kullanıcı akışını doğrula.

Karar kaynakları: [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014]], [[70 Kararlar/ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi|ADR-0016]].
