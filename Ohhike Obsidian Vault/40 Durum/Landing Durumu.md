---
id: durum-landing
baslik: Landing Durumu
tip: durum
durum: aktif
alan: landing
guncellenme: 2026-08-12
ozet: Landing uygulamasının canlı teknik durumunu ve sıradaki işlerini tutar.
---

# Landing Durumu

## Çalışan durum

- Workspace: `apps/landing`
- React 19 + TypeScript 6 + Vite 8 runtime ve production build çalışıyor.
- `pnpm dev:landing` uygulamayı `127.0.0.1:5174`, preview komutu `127.0.0.1:4174` üzerinde açıyor.
- Landing `@ohhike/design-tokens`, `@ohhike/ui` ve bundle içinde self-host edilen Manrope fontunu tüketiyor; başka uygulamanın kaynak kodunu import etmiyor.
- First-paint bootstrap ile `system`, `light`, `dark` tema seçimi uygulanıyor ve `ohhike-landing-theme` anahtarında yerel olarak korunuyor.
- Skip link, ana landmark, 1280px container, 12 kolon grid, responsive section ve reduced-motion temeli hazır.
- SEO başlık/açıklama/OG/Twitter metadata'sını `SeoMeta` ve Vite HTML dönüşümü yönetiyor; canonical ile mutlak paylaşım görseli yalnız geçerli `VITE_LANDING_SITE_URL` verildiğinde oluşuyor.
- App, demo, repository ve site hedefleri `VITE_APP_URL`, `VITE_APP_SITE_URL`, `VITE_REPOSITORY_URL`, `VITE_LANDING_SITE_URL` public environment sözleşmesinde tek noktadan yönetiliyor.
- Optimize light/dark logolar, favicon ve `hazirlik` maskotu `apps/landing/public/assets` altında; header/footer uygulama temasına göre gerçek logo asset'ini değiştiriyor ve dark logoya CSS filtresi uygulamıyor.
- Sticky desktop header; `Özellikler`, `Nasıl çalışır?`, `Self-host` ve `SSS` anchor navigasyonu, tema eylemi, GitHub CTA'sı ve demo modal eylemiyle çalışıyor.
- Tablet/mobile header, erişilebilir Radix Sheet menüye dönüşüyor; menü bağlantı seçildiğinde kapanıyor.
- Hero, `Kod akıyor. Sen de hareket et.` anlatısı, self-host değer önerisi ve yapılandırılmış gerçek CTA hedeflerini gösteriyor.
- Hero badge ve CTA altı yardımcı slogan kaldırıldı; ana mesaj doğrudan başlık, açıklama ve eylemlerle başlıyor.
- Ürün sahnesi Ohhike maskotu ve çalışan üç yeteneği anlatıyor; sahte aktivite sayısı, kalori, testimonial veya müşteri logosu göstermiyor.
- Güven şeridi veri sahipliği, sade günlük kullanım ve yargılamayan ürün dilini üç kısa blokta açıklıyor.
- `Özellikler` section'ı Bugün, Haftam, beslenme kataloğu/öğün ve serbest spor kaydı olmak üzere çalışan dört Web/API yeteneğini anlatıyor.
- Section üst etiketleri kaldırıldı; ana başlık ve açıklamalar görsel hiyerarşiyi tek başına kuruyor. Özellik kartları geniş ekranda `3 + 1`, tablette iki kolon, dar ekranda tek kolon ilerliyor.
- `Nasıl çalışır?` section'ı `Planla → Kaydet → Geri bak` ürün döngüsünü optimize yol illüstrasyonu ve `harita` panda varlığıyla responsive iki kolon/tek kolon düzende gösteriyor.
- `Self-host` section'ı SQLite veri sahipliği, açık migration/readiness/backup/restore operasyonları ve zorunlu dış servis olmaması gibi doğrulanmış sınırları anlatıyor.
- Self-host terminali çalışan migration, backup ve güvenli restore komutlarını gösterip kopyalıyor; ayrıntılı Docker Compose kurulumu repository self-host rehberine bağlıdır.
- Header anchor'ları `Özellikler`, `Nasıl çalışır?`, `Self-host` ve `SSS` section'larına gider; sticky header için scroll offset uygulanır.
- `SSS` alanı ürün kapsamı, self-host modeli, veri sahipliği, tıbbi sınır, mobile durumu ve telemetry konusunda altı erişilebilir native disclosure içeriyor.
- Header, hero ve son CTA içindeki `Demo'yu gör` eylemi erişilebilir modalda public demo hesabını gösteriyor; `Devam et` yalnız geçerli `VITE_APP_SITE_URL` hedefi varsa link oluyor. Son CTA gerçek uygulama/repository hedeflerini yapılandırmaya göre gösteriyor; footer ürün anchor'larını, dokümantasyonu ve kaynak kodu tek yerde topluyor.
- Tema kontrolü görünür metin kullanmadan erişilebilir isimli tek ikon butonu olarak çalışıyor; güven şeridi ve kart ikonları sabit merkezleme kutularına hizalanıyor.
- Son CTA ve footer aynı `landing-container` genişlik sözleşmesini kullanıyor.
- Landing motion katmanı progressive enhancement olarak çalışıyor: hero, güven şeridi, section içerikleri, kartlar, SSS, CTA ve footer görünür alana girerken yalnız opacity/transform ile yumuşak `420 ms` reveal alıyor; kartlarda en fazla `180 ms` stagger uygulanıyor.
- İlk viewport scroll reveal'dan ayrıdır: first-paint sınıfı HTML bootstrap'ında hazırlanır, başlangıç state'i bir render frame'i boyunca korunur ve navbar → başlık → açıklama → CTA → ürün sahnesi sırası `140/280/420/600 ms` gecikmelerle ikinci frame'de başlar; içerik render olduktan sonra gizlenmez.
- Feature kartları, güven ikonları ve iki maskot yalnız hover sırasında küçük bir hareketle geri bildirim veriyor; sürekli loop, parallax veya layout animasyonu kullanılmıyor.
- JavaScript kapalıyken içerik görünür kalıyor; `prefers-reduced-motion` tercihinde reveal ve dekoratif hover hareketleri etkisizleşiyor.
- Vite build'i `robots.txt` dosyasını her zaman, `sitemap.xml` dosyasını ise yalnız yayın URL'si tanımlandığında üretiyor.
- Ohhike varlıklarından hazırlanan 1280×720 paylaşım görseli ve favicon/apple touch icon public asset alanından servis ediliyor.
- Landing bileşen testleri temel ürün/self-host içeriğini, tema değişimini ve SSS etkileşimini doğruluyor.
- Production Landing image'ı unprivileged nginx üzerinde non-root, read-only ve healthcheck'li çalışıyor; sürüm workflow'u amd64/arm64 manifest üretimini tanımlıyor.

## Hazır girdiler

- Logo, maskotlar ve arka planlar `assets/` altında.
- Ortak renkler `@ohhike/design-tokens` paketinde.
- Ürün anlatısı [[10 Ürün/Ürün Vizyonu|Ürün Vizyonu]] notunda.
- Referans görselin Ohhike'a uyarlanan section mimarisi, gerçek ekran görüntüsü politikası ve dört fazlık teslim sırası [[60 Planlar/Plan - Landing Page Geliştirme|Plan - Landing Page Geliştirme]] notunda hazırdır.

## Sıradaki

- Yayın ortamında gerçek `VITE_LANDING_SITE_URL`, `VITE_REPOSITORY_URL` ve varsa `VITE_APP_URL` değerlerini tanımlamak.
- Bağlı tarayıcı erişiminde geçici gerçek Web + API demo instance'ından hassas veri içermeyen `Bugün`, `Haftam` ve `Beslenme` ekranlarını alıp ilgili sahnelere yerleştirmek.
- 390, 768 ve 1440px light/dark ekran görüntüsü; 200% zoom ve Lighthouse kabul turuyla [[60 Planlar/Plan - Landing Page Geliştirme|Landing planındaki]] açık görsel yayın kanıtını kapatmak.

## Son doğrulama

- Landing lint başarılı.
- Landing TypeScript build başarılı.
- Landing production Vite build başarılı.
- İki landing bileşen testi başarılı.
- Production preview ana HTML, `robots.txt` ve OG görseli için `200 OK` döndü.
- `VITE_LANDING_SITE_URL=https://ohhike.example` ile ayrı build alındı; canonical, `og:url`, mutlak paylaşım görseli, robots sitemap bildirimi ve geçerli `sitemap.xml` doğrulandı.
- Geçici ayrı SQLite instance'ında Better Auth demo hesabı, iki gerçek aktivite, üç plan maddesi ve bir beslenme kaydı gerçek endpoint'lerle oluşturuldu; Today bileşik yanıtı doğrulandı.
- Landing dev sunucusu ve ana HTML yanıtı `200 OK` döndü.
- Faz 2 yol illüstrasyonu ve harita maskotu asset yanıtları `200 OK` döndü; production bundle içinde bütün Faz 2 section metinleri doğrulandı.
- Tarayıcı bağlantısı tekrarlanan denemelerde kullanılabilir browser örneği döndürmedi; bu nedenle gerçek ekran yakalama ve viewport görsel kabul maddesi açık.
- Gerçek Docker Compose release smoke'unda Landing healthcheck `200 OK` döndü.
