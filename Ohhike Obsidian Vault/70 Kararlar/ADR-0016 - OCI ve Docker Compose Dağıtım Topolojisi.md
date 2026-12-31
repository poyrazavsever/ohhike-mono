---
id: adr-0016-oci-docker-compose-dagitim
baslik: ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi
tip: karar
durum: aktif
alan: platform
guncellenme: 2026-12-31
ozet: Ohhike self-host sürümünün üç OCI image, tek SQLite volume ve açık migration sıralı Docker Compose topolojisini kaydeder.
---

# ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi

> Compose topolojisi geçerlidir; public image yayını ve self-host amacı [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]] ile kalktı. Dosyalar `deploy/` altındadır.

## Durum

Kabul edildi — 2026-08-12

## Bağlam

Ohhike'ın self-host iddiası yalnız kaynak koddan çalışan geliştirme komutlarına dayanamaz. Operatörün sürüm sabitleyebildiği, SQLite verisinin yerini açıkça gördüğü, migration sırasını denetleyebildiği ve Web ile API'yi güvenli aynı-origin topolojisinde çalıştırabildiği tekrarlanabilir bir dağıtım paketi gerekir.

## Karar

- API, Web ve Landing ayrı OCI image'ları olarak üretilir. API image'ı Node runtime; Web ve Landing image'ları unprivileged nginx runtime kullanır.
- `compose.yml`, tek `/data` named volume'ünü yalnız migration ve API servislerine bağlar. SQLite dosyası istemci veya statik servis container'larına verilmez.
- Migration, API startup'ının örtük yan etkisi değildir. Tek seferlik `migrate` servisi başarılı tamamlanmadan API; API readiness sağlanmadan Web gateway başlamaz.
- API host portu yayınlanmaz. Web container'ı `/api/` isteklerini internal Compose ağı üzerinden API'ye iletir; tarayıcı auth ve domain çağrıları aynı origin'de kalır.
- Web ve Landing host portları güvenli varsayılan olarak yalnız `127.0.0.1` adresine bind edilir. Public trafik örnek Caddy yapılandırması veya eşdeğer reverse proxy ile HTTPS üzerinden terminate edilir.
- Public production `WEB_ORIGIN` için HTTPS startup'ta zorunludur; yalnız loopback origin'leri yerel production provası için HTTP kullanabilir. Web gateway üst proxy'den gelen doğrulanmış `X-Forwarded-Proto` değerini API'ye koruyarak iletir.
- Runtime container'ları non-root kullanıcıyla, `read_only`, `no-new-privileges` ve düşürülmüş Linux capability set'iyle çalışır. Yalnız gerekli geçici dizinler `tmpfs` olur.
- `.env.selfhost` rastgele auth secret ile üretilir ve var olan dosyayı ezmez. Production, placeholder secret kabul etmez.
- Sürümlü `v*.*.*` tag'i API, Web ve Landing için `linux/amd64` ve `linux/arm64` manifestleri, provenance ve SBOM üretir.
- Release smoke; temiz build, migration, readiness, signup/session, gerçek activity yazımı, restart kalıcılığı, online backup ve temiz hedef restore akışını geçici bir Compose projesinde doğrular.

## Sonuçlar

- Küçük instance kurulumu tek Compose dosyası ve tek kalıcı volume ile tekrarlanabilir olur.
- API'nin public ağ yüzeyi daralır; CORS/cookie topolojisi ile web dağıtımı aynı origin üzerinde kalır.
- Upgrade öncesi sabit image tag'i, yedek ve açık migration adımı gerekir; otomatik downgrade vaat edilmez.
- Kaynaktan image build ilk çalıştırmada native SQLite derleme maliyeti taşır; yayınlanan multi-arch image bu maliyeti operatörden kaldırır.
- Public yayın için repository lisansı ürün sahibinin açık kararı olarak ayrıca belirlenmelidir.

## Alternatifler

- Tek container içinde API ve statik uygulamalar: process yaşam döngüsü, health ve bağımsız cache sınırlarını bulanıklaştırır.
- API portunu doğrudan host'a açmak: gereksiz public saldırı yüzeyi ve cross-origin auth karmaşıklığı oluşturur.
- Startup'ta örtük migration: migration hatasını uygulama restart döngüsüyle karıştırır ve operasyon kanıtını zayıflatır.
- MVP'de Kubernetes/Helm: küçük self-host hedefi için gereksiz operasyon yükü yaratır.

## İlişkili kaynaklar

- [[30 Sistem/Self-host Operasyon Tasarımı|Self-host Operasyon Tasarımı]]
- [[50 Rehberler/Rehber - Self-host Yayını|Self-host Yayını Rehberi]]
- [[70 Kararlar/ADR-0003 - Self-host Önceliği|ADR-0003]]
- [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010]]
- [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014]]
