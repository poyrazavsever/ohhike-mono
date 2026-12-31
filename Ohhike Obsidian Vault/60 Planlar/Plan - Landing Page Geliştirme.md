---
id: plan-landing-page-gelistirme
baslik: Plan - Landing Page Geliştirme
tip: plan
durum: aktif
alan: landing
guncellenme: 2026-12-31
ozet: Ohhike landing sayfasının anlatı mimarisini, gerçek ürün görsellerini ve yayın kalitesini dört uygulanabilir faza böler.
---

# Plan - Landing Page Geliştirme

> Self-host ve açık kaynakla ilgili bölümler [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]] ile geçersizdir. Güncel yol: [[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]].

## Amaç

Ohhike'ı ilk kez gören bir yazılımcının birkaç saniye içinde ürünün ne yaptığını, neden self-host edildiğini ve nasıl başlayacağını anlamasını sağlayan; gerçek ürün ekranlarına dayanan, sade ve yayınlanabilir bir landing sayfası kurmak.

Bu plan, genel yol haritasındaki [[60 Planlar/Plan - MVP Yol Haritası#Faz 6 — Landing|Landing fazını]] kendi içinde dört küçük faza ayırır.

## Uygulama durumu

- **Faz 0 tamamlandı — 2026-08-12:** React/Vite runtime, ortak token/UI bağımlılıkları, first-paint tema, responsive shell, yerel Manrope, optimize marka varlıkları, SEO/CTA environment sözleşmesi ve root çalışma komutları kuruldu.
- **Faz 1 arayüz teslimatı — 2026-08-12:** Responsive sticky header, mobile sheet menü, gerçek hedefe düşen CTA'lar, hero anlatısı, maskotlu ürün sahnesi ve üç maddelik güven şeridi kuruldu. Sahte metrik veya mock ürün verisi kullanılmadı.
- **Faz 1 açık kalite kapısı:** Geçici gerçek SQLite/API demo verisi doğrulandı; ancak bu çalışma ortamı bağlı tarayıcı sunmadığı için gerçek `Bugün` desktop/mobile ekran görüntüsü henüz alınamadı. Görsel dosya eklenmeden Faz 1 bütünüyle kapanmış sayılmaz.
- **Faz 2 arayüz teslimatı — 2026-08-12:** Dört çalışan ürün yeteneği, `Planla → Kaydet → Geri bak` akışı, optimize marka illüstrasyonları ve doğrulanmış SQLite/migration/backup/restore anlatısına dayanan self-host section'ı kuruldu. Docker Compose/OCI paketi son release hazırlığında uygulanıp gerçek smoke ile doğrulandı.
- **Faz 2 açık kalite kapısı:** Bağlı tarayıcı olmadığı için gerçek `Haftam` ve `Beslenme` ürün görselleri yakalanamadı; sahte ekran üretilmedi. Faz 1 ve Faz 2 görselleri birlikte açık kalır.
- **Faz 3 kod teslimatı — 2026-08-12:** Altı soruluk erişilebilir SSS, son CTA, responsive footer, paylaşım görseli, OG/Twitter metadata, canonical, robots/sitemap üretimi ve iki bileşen testi tamamlandı. Production build/preview smoke ve yayın URL'si verilen build doğrulandı.
- **Açık görsel kabul kapısı:** Çalışma ortamı bağlı tarayıcı örneği sağlamadığı için gerçek ürün ekran görüntüleri, 390/768/1440 light-dark kabul görüntüleri, 200% zoom ve Lighthouse raporu üretilemedi. Bu maddeler kod teslimatından ayrı yayın kanıtı olarak açık kalır; sahte veya elle çizilmiş ürün ekranı kullanılmaz.
- **Sıradaki:** Yayın ortamında gerçek `VITE_LANDING_SITE_URL` ve gerekiyorsa `VITE_APP_URL` değerlerini ver; bağlı tarayıcıyla açık görsel kabul kapısını kapat.

## Referans analizi ve uyarlama

Gönderilen referans aşağıdaki kompozisyon kararları için yön verir:

- Ortalanmış, kısa bir hero anlatısı ve hemen altında büyük ürün ön izlemesi.
- Beyaz alanı koruyan, açık renk geçişli geniş section zeminleri.
- Ürün ekranını destekleyen küçük bilgi kartları ve kısa fayda metinleri.
- Aşağı doğru ilerledikçe özellik, kullanım biçimi ve SSS ile derinleşen tek sayfalık hikâye.
- Az sayıda güçlü CTA; aynı görünümde birbirine rakip çok sayıda eylem yoktur.

Ohhike uyarlamasında:

- Referansın mavi/pembe atmosferi `primary-soft`, `secondary-soft` ve nötr yüzeylerle yeşil–turuncu bir auraya dönüşür.
- Yoğun blur, elevation ve kart gölgeleri kullanılmaz; katmanlar ince border, yüzey tonu ve spacing ile ayrılır.
- Sahte müşteri logoları, testimonial, kullanıcı sayısı veya performans metriği eklenmez.
- Ürün ön izlemeleri illüstrasyon gibi yeniden çizilmez; çalışan web uygulamasından alınan gerçek ekran görüntüleri kullanılır.
- Panda hero veya son CTA'da yardımcı marka öğesidir; her kartta tekrar etmez.
- Sayfa hesabı olmayan ziyaretçiye de `system` temasıyla light/dark destek verir.

## Ana anlatı

### Konumlandırma

> Yazılımcılar için self-host edilebilir hareket, spor ve beslenme takibi.

### Hero mesaj yönü

- Ana başlık: `Kod akıyor. Sen de hareket et.`
- Destek metni: `Yürüyüşünü, antrenmanını, öğünlerini ve haftalık planını tek yerde tut. Verin kendi instance'ında kalsın.`
- Birincil CTA: `Ohhike'ı kullan`
- İkincil CTA: `Kaynak kodu incele`

Metinler son uygulama turunda gerçek hedef URL ve yayın modeline göre kesinleştirilir. Tıbbi vaat, yapay sağlık skoru veya kanıtlanmamış sonuç iddiası kullanılmaz.

## Section mimarisi

Sayfa aşağıdaki sırayla tek, kesintisiz bir ürün hikâyesi anlatır:

1. **Header**
   - Yazılı Ohhike logosu.
   - `Özellikler`, `Nasıl çalışır?`, `Self-host`, `SSS` anchor bağlantıları.
   - Görünür label kullanmayan, erişilebilir isimli ikon tema değiştirici.
   - Desktop'ta `Uygulamayı aç`, mobile'da erişilebilir menü.
   - Scroll sonrası gerekiyorsa yüzey + alt border ile sticky davranış; shadow yok.

2. **Hero ve ürün sahnesi**
   - H1, kısa açıklama ve iki CTA; ayrı konumlandırma badge'i kullanılmaz.
   - Gerçek `Bugün` ekran görüntüsü ana cihaz/pencere yüzeyi olarak yer alır.
   - Çevresinde en fazla üç küçük bağlam kartı: haftalık plan, aktivite süresi ve öğün özeti.
   - Arka plan yalnız soft yeşil/turuncu radial yüzeylerle sakin tutulur; sürekli animasyon yoktur.

3. **Güven şeridi**
   - Müşteri logosu yerine üç doğrulanabilir ürün ilkesi: `Self-host`, `Veri sende`, `Günlük kullanım için sade`.
   - Her ifade kısa açıklama ve anlamlı ikonla desteklenir.

4. **Temel yetenekler**
   - Dört düşük yoğunluklu kart: `Bugünü takip et`, `Haftanı planla`, `Beslenmeni kaydet`, `Her spora alan aç`.
   - Geniş ekranda üç eş kart ve altında tam genişlikte dördüncü kart; tablet/mobile'da iki/tek kolon akış.
   - Çalışmayan veya P0 kapsamı dışında kalan özellik anlatılmaz.

5. **Üç adımda günlük akış**
   - `Planla → Kaydet → Geri bak` sırası.
   - Kısa metin ve gerçek arayüz kırpımlarıyla ürünün ekran süresini artırmadan nasıl kullanıldığı gösterilir.
   - Mobile'da adımlar tek kolonda doğal belge akışına döner; yatay carousel zorunlu değildir.

6. **Self-host ve veri sahipliği**
   - Sol tarafta neden self-host olduğuna dair kısa anlatı; sağda doğrulanmış kurulum komutu veya dokümantasyon ön izlemesi.
   - `Kendi sunucun`, `SQLite ile taşınabilir veri`, `Zorunlu üçüncü taraf telemetry yok` gibi yalnız kod ve dokümantasyonla doğrulanan mesajlar.
   - `Kurulumu incele` ve `GitHub` hedefleri gerçek yayın URL'lerine bağlanır.

7. **SSS**
   - En fazla 5–6 soru: Ohhike nedir, kimler için, self-host zorunlu mu, veriler nerede, mobile var mı, sağlık/tıbbi ürün mü?
   - Native `details/summary` veya eşdeğer erişilebilir disclosure kullanılır.
   - Henüz tamamlanmamış mobile gibi konular açık durum diliyle anlatılır; yayınlanmış gibi gösterilmez.

8. **Son CTA ve footer**
   - Ana kapanış başlığı doğrudan CTA'yı taşır; ayrı üst etiket kullanılmaz.
   - Birincil uygulama, ikincil kurulum/kaynak kod CTA'sı.
   - Panda yalnız burada veya hero'da kullanıldıysa ikinci kez çok baskın olmayacak biçimde yer alır.
   - Footer: ürün, dokümantasyon, kaynak kod, lisans/gizlilik bağlantıları ve sürüm bilgisi için yer.

## Sayfa sistemi

### Yerleşim

- İçerik container'ı en fazla `1280px`; desktop gutter `24–32px`, mobile gutter `16px`.
- Section araları desktop'ta `80–96px`, dar ekranda `56–64px`.
- Hero başlığı okunabilirliği korumak için yaklaşık `14–16` kelimeyi aşmaz; metin genişliği `720px` civarında sınırlandırılır.
- Büyük ön izleme yüzeyi `16–18px` radius, ince border ve soft surface kullanır.
- 12 kolon grid desktop'ta; tablet ve mobile'da içerik önceliğine göre 2/1 kolona düşer.

### Görsel dil

- Kaynak tokenlar `@ohhike/design-tokens`; sayfa içinde bağımsız hex paleti kurulmaz.
- Primary yeşil ana CTA ve vurgu; turuncu yalnız sıcak ikincil vurgu olarak kullanılır.
- Shadow kullanılmaz. Ürün ekranı ile zemin ayrımı border ve kontrastla sağlanır.
- Manrope yerel WOFF2 dosyasıyla servis edilir; runtime font servisi zorunlu olmaz.
- İkonlar tek çizgi ağırlığı ve tutarlı ölçekte kullanılır.

### Tema ve hareket

- Varsayılan `system`; manuel light/dark seçimi yerel olarak korunur.
- İlk paint'te yanlış tema parlaması engellenir.
- Hover/focus geçişleri token süreleriyle sınırlıdır; parallax, otomatik carousel ve sürekli yüzen kart animasyonu yoktur.
- `prefers-reduced-motion` bütün dekoratif geçişleri kaldırır.

### Gerçek ürün görselleri

- Ekran görüntüleri çalışan yerel Web + API üzerinden Playwright ile alınır; mock servis veya elle üretilmiş dashboard kullanılmaz.
- Yakalanacak adaylar: `Bugün`, `Haftam`, `Beslenme` ve gerekirse `Ayarlar`.
- Görsellerde gerçek kişisel e-posta, token, instance secret veya geliştirici makine bilgisi bulunmaz.
- En az 1440px desktop ve 390px mobile sunum varyantı hazırlanır; kırpma CSS ile metin okunabilirliğini bozmadan yapılır.
- PNG/WebP boyutu ve `srcset` optimize edilir; kritik olmayan görseller lazy load edilir.

## Kapsam

- `apps/landing` içinde bağımsız React + Vite uygulaması.
- Ortak design token, logo, maskot ve seçilmiş ürün görselleri.
- Tek sayfalık anchor navigasyonlu landing.
- Light/dark/system tema, responsive yapı, erişilebilirlik ve SEO temeli.
- Gerçek uygulama, GitHub ve self-host dokümantasyon CTA'ları.
- Playwright ile alınan gerçek ekran görüntüleri ve temel görsel kabul turu.

## Kapsam dışı

- Blog, CMS, fiyatlandırma, newsletter veya e-posta toplama.
- Kullanıcı testimonial'ı, müşteri logosu veya ölçülmemiş başarı sayıları.
- İnteraktif ürün demosu ya da landing içinde oturum açmış uygulama state'i.
- Çok dilli site; ilk teslim Türkçe içerikle ilerler, metin yapısı ileride i18n'e taşınabilir tutulur.
- Mobile uygulamayı tamamlanmadan indirilebilir/published göstermek.
- Landing'e özel yeni backend endpoint'i veya analytics zorunluluğu.

## Dört fazlık uygulama planı

### Faz 0 — Foundation ve içerik sözleşmesi

#### Sonuç

Landing bağımsız olarak çalışır, ortak tasarım sistemini tüketir ve sonraki section'ların güvenle kurulacağı teknik iskelete sahip olur.

#### Küçük görevler

1. `apps/landing` için Vite + React + TypeScript runtime, `index.html`, build ve preview komutlarını kur.
2. Root komutlarına `dev:landing` ve `build:landing` girişlerini ekle; Turbo görevleriyle uyumu doğrula.
3. Ortak `@ohhike/design-tokens` ve gerekirse `@ohhike/ui` bağımlılıklarını bağla.
4. Global reset, container, section, typographic measure ve responsive grid yardımcılarını oluştur.
5. First-paint tema bootstrap'ı, `system/light/dark` seçimi, skip link ve ana landmark iskeletini kur.
6. Logo/maskotların landing için optimize edilmiş kopyalarını uygulama asset alanına al; kaynak dosyalara dokunma.
7. Title, description, favicon, canonical için environment tabanlı SEO iskeletini hazırla.
8. CTA hedeflerini tek yapılandırma noktasında tanımla; doğrulanmamış URL için kırık link üretme.

#### Çıkış kapısı

- `pnpm dev:landing`, landing uygulamasını tek başına başlatır.
- Typecheck ve production build geçer.
- Light/dark first paint ve 320–1440px boş shell bozulmaz.
- Ürün özelliği veya sahte veri içermeyen erişilebilir temel sayfa render olur.

### Faz 1 — Header, hero ve gerçek ürün sahnesi

#### Sonuç

İlk viewport ürünün ne olduğunu açıklar ve gerçek Ohhike arayüzüyle görsel güven oluşturur.

#### Küçük görevler

1. Responsive header, anchor navigasyon, tema kontrolü ve mobile menüyü kur.
2. Hero metnini, iki CTA'yı ve güven etiketini uygula.
3. Yerel Web + API üzerinde güvenli demo hesabı/verisi oluştur; mock endpoint kullanma.
4. Playwright ile gerçek `Bugün` ekranını desktop ve mobile boyutlarında yakala.
5. Görseli WebP/PNG varyantlarına optimize et, ölçü ve lazy/eager yükleme politikasını belirle.
6. Hero ürün sahnesi ve en fazla üç küçük bağlam kartını responsive olarak yerleştir.
7. Güven şeridini hero sonuna ekle.
8. Header/hero için klavye, focus, kontrast, reduced motion ve mobile taşma kontrolü yap.

#### Çıkış kapısı

- Ziyaretçi ilk viewport'ta hedef kitleyi, temel faydayı ve self-host farkını anlayabilir.
- Birincil/ikincil CTA gerçek ve ulaşılabilir hedeflere gider.
- Hero ekranı çalışan ürünün gerçek görüntüsüdür; hassas veri içermez.
- 320, 375, 768, 1024, 1280 ve 1440px genişliklerde yatay scroll oluşmaz.

### Faz 2 — Ürün hikâyesi ve self-host değeri

#### Sonuç

Ziyaretçi Ohhike'ın günlük kullanımını ve veri sahipliği farkını kısa bir sayfa akışında anlayabilir.

#### Küçük görevler

1. Dört temel yetenek kartını çalışan Web/API kapsamıyla eşleştir.
2. `Planla → Kaydet → Geri bak` akışını uygula.
3. `Haftam` ve `Beslenme` için gerçek ürün görsellerini Playwright ile yakala ve optimize et.
4. Büyük/küçük feature bloklarında ekran görüntülerini tekrar etmeyecek biçimde kullan.
5. Self-host/veri sahipliği section'ını doğrulanmış teknik metinlerle kur.
6. Kurulum komutu gösterilecekse temiz ortamda doğrula; kopyalama eylemine görünür geri bildirim ekle.
7. Section anchor hedeflerini, scroll offset ve aktif/focus davranışını doğrula.
8. Tablet/mobile sıralamasında metin önce, destekleyici görsel sonra olacak şekilde bilgi önceliğini koru.

#### Çıkış kapısı

- Landing'de anlatılan her ürün yeteneği çalışan kod veya güncel dokümantasyonla doğrulanır.
- Hiçbir section sahte ürün verisine, sahte metriğe veya gelecek özelliği olmuş gibi anlatmaya dayanmaz.
- Self-host CTA'sı temiz ve güncel kurulum kaynağına gider.
- Ana hikâye JavaScript kapalıyken de okunabilir temel HTML içeriği olarak kalır.

### Faz 3 — SSS, son CTA ve yayın kapısı

#### Sonuç

Landing SEO, performans, erişilebilirlik ve responsive kalite kontrolleri tamamlanmış şekilde yayınlanabilir olur.

#### Küçük görevler

1. Doğrulanmış 5–6 soruluk erişilebilir SSS disclosure alanını oluştur.
2. Son CTA ve footer bağlantılarını gerçek hedeflerle tamamla.
3. Open Graph/Twitter metadata ve paylaşım görselini Ohhike varlıklarıyla hazırla.
4. Favicon/app icon, robots ve sitemap gereksinimlerini yayın URL'sine göre tamamla.
5. Görseller için width/height, responsive source, lazy loading ve format optimizasyonunu doğrula.
6. Semantic heading sırası, landmark, keyboard, focus, contrast, alt text, 200% zoom ve reduced motion turunu yap.
7. Lighthouse benzeri ölçümle performans, erişilebilirlik, best practices ve SEO risklerini kapat.
8. Playwright ile light/dark; 390, 768 ve 1440px ekran görüntülerini alıp görsel kabul yap.
9. README, `Landing Durumu` ve gerekli çalışma/yayın komutlarını güncelle.

#### Çıkış kapısı

- Production build ve preview smoke geçer.
- Kritik CTA ve anchor bağlantıları kırık değildir.
- Lighthouse hedefi: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95; ortam kaynaklı sapma belgelenir.
- 200% zoom ve 320px genişlikte içerik/eylem kaybı yoktur.
- Light/dark ekran görüntüleri ve gerçek ürün görselleri manuel kabul için hazırdır.
- Landing'in anlattığı ürün durumu Vault ve çalışan kodla aynıdır.

## Faz bağımlılığı

```text
Faz 0: teknik shell
  → Faz 1: ilk viewport + gerçek Bugün görseli
    → Faz 2: ürün hikâyesi + gerçek Haftam/Beslenme görselleri
      → Faz 3: güven, SEO ve yayın kabulü
```

Fazlar sırayla kapanır. Faz 1 ve 2 içindeki ekran görüntüsü alma/optimizasyon işleri, ilgili section kodlamasıyla paralel yürüyebilir; ancak görsel kaynağı her zaman çalışan Web + API olur.

## Genel çıkış ölçütü

- Landing, Ohhike'ı tek cümlede doğru konumlandırır ve kullanıcıyı çalışan ürün ya da doğrulanmış kurulum yoluna taşır.
- Ortak tokenlar, shadow kullanmayan yüzey sistemi ve responsive kurallar eksiksiz uygulanır.
- Bütün ürün iddiaları gerçek Web/API davranışıyla eşleşir.
- Gerçek ekran görüntüleri hassas veri içermeden optimize edilmiş biçimde servis edilir.
- SEO, erişilebilirlik, performans ve light/dark kabul kapıları geçer.
- [[40 Durum/Landing Durumu|Landing Durumu]] uygulamayla aynı gerçekliği anlatır ve `pnpm vault:check` geçer.
