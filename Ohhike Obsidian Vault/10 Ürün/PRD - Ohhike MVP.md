---
id: urun-prd-ohhike-mvp
baslik: PRD - Ohhike MVP
tip: urun
durum: planlandi
alan: urun
guncellenme: 2026-12-31
ozet: Ohhike MVP'nin problemi, kullanıcıları, gereksinimleri, kabul ölçütleri ve başarı sinyalleri için ana ürün belgesidir.
---

# PRD - Ohhike MVP

> Self-host ve açık kaynakla ilgili bölümler [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]] ile geçersizdir. Güncel yol: [[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]].

## Belge özeti

| Alan | Değer |
| --- | --- |
| Ürün | Ohhike |
| Sürüm | MVP |
| Hedef kitle | Uzun süre masa başında çalışan, teknik araçlara aşina bireyler |
| Temel fark | Basit günlük takip + haftalık plan + self-host veri sahipliği |
| Platformlar | Web, React Native mobile ve destekleyici landing |
| Belge durumu | Planlandı; uygulama başlamadan önce ürün kaynağı |

## 1. Problem

Yazılımcılar ve diğer masa başı çalışanlar günün büyük bölümünü hareketsiz geçirir. Hareket, spor, beslenme ve haftalık hedefler farklı uygulamalara dağılır; kapsamlı fitness ürünleri ise veri girişi ve dikkat maliyetini artırır. Sağlık verisinin üçüncü taraf bir SaaS'ta tutulması da teknik kullanıcıların kontrol beklentisiyle uyuşmayabilir.

Ohhike, tıbbi bir ürün olmadan şu sorunu çözer:

> Bugün ne yapmayı planladım, ne yaptım ve haftam nasıl gidiyor?

## 2. Ürün tezi

Bir takip ürünü, kullanıcıyı daha fazla ekran başında tutmamalıdır. Günlük kayıt hızlı, haftalık durum bir bakışta anlaşılır, veri sahipliği açık olmalıdır. Sevimli panda karakteri deneyimi insani hale getirir; ürün dili utandırmaz veya yapay performans baskısı kurmaz.

## 3. Hedef kullanıcılar

### Birincil — Self-host geliştirici

- Kendi sunucusu, NAS'ı veya homelab'i vardır.
- Kişisel verisinin nerede tutulduğunu önemser.
- Karmaşık yapılandırmayı yapabilir fakat günlük kullanımda sadelik ister.
- Gün boyunca uzun süre oturduğunu bilir; küçük hareket alışkanlıkları kurmak ister.

### İkincil — Teknik fakat self-host deneyimi sınırlı kullanıcı

- Hazır Docker Compose yönergelerini izleyebilir.
- Web ve mobile arasında aynı veriyi görmek ister.
- Gelişmiş fitness analitiğinden çok düzenli takip ve planlama arar.

### Şimdilik hedeflenmeyen

- Klinik takip gerektiren kullanıcılar.
- Profesyonel spor performansı analizi isteyen atletler.
- Takım veya çalışan sağlığı için merkezi yönetim isteyen şirketler.

## 4. Jobs to be done

- Güne başladığımda, bugün planladığım hareketleri hemen görmek istiyorum; böylece iş arasında ne yapacağımı unutmam.
- Bir yürüyüşü veya sporu bitirdiğimde, birkaç alanla kaydetmek istiyorum; böylece takip işi egzersizin kendisinden ağır olmaz.
- Haftaya bakarken hareket, beslenme ve diğer hedefleri günlere dağıtmak istiyorum; böylece ayrı planlayıcılara ihtiyaç duymam.
- Kendi instance'ımı çalıştırdığımda verinin konumunu ve yedeğini kontrol etmek istiyorum; böylece kişisel sağlık verimin sahibi kalırım.
- Birkaç boş günün ardından geri döndüğümde yargılanmadan devam etmek istiyorum; böylece uygulamayı tamamen bırakmam.

## 5. Ürün hedefleri

### Hedefler

1. İlk başarılı kayda kadar geçen süreyi düşük tutmak.
2. Günlük kayıt ve haftalık planı tek tutarlı bilgi mimarisinde birleştirmek.
3. Web ve mobile arasında güvenilir veri sürekliliği sağlamak.
4. Self-host kurulum, yükseltme ve yedekleme sınırlarını ürünün parçası yapmak.
5. Erişilebilir light/dark arayüz ile sakin, modern ve ayırt edilebilir bir marka kurmak.

### Hedef olmayanlar

- Kullanıcının sağlığı hakkında teşhis veya kişiselleştirilmiş tıbbi öneri vermek.
- Sosyal etkileşimle büyümek.
- İlk sürümde bütün spor türleri için özel alanlar üretmek.
- Büyük kurumsal ölçek veya yüksek yazma eşzamanlılığı çözmek.
- Kullanıcıyı streak kaybı veya negatif skorla cezalandırmak.

## 6. Deneyim ilkeleri

- **Bugün önce gelir:** ana giriş noktası bugünün planı ve kayıtlarıdır.
- **Hızlı kayıt:** yaygın aktivite kaydı ideal olarak 30 saniyeden kısa sürmelidir.
- **Progressive disclosure:** temel alanlar görünür, ileri ayrıntılar isteğe bağlıdır.
- **Yerel ve anlaşılır dil:** teknik espriler destekleyici olabilir; sağlık metinleri net ve iddiasızdır.
- **Kullanıcı kontrolü:** düzenleme, silme, export ve instance adresi açıkça erişilebilir olur.
- **Aynı zihinsel model:** web ve mobile aynı terimleri ve durumları kullanır; platforma uygun navigasyon farklı olabilir.

## 7. Bilgi mimarisi

```text
Bugün
├── Bugünün planı
└── Tamamlanan aktiviteler

Haftam
├── Günlere göre plan
└── Haftalık özet

Kayıtlar
└── Aktiviteler

Beslenme
├── Tarih aralığı özeti
├── Öğün geçmişi
└── Katalogdan öğün oluşturma

Ayarlar
├── Profil ve tercihler
├── Görünüm
├── Instance bilgisi
└── Veri ve oturum
```

Landing; ürün hikâyesi, temel özellikler, self-host değeri, ekran ön izlemeleri, kurulum/dokümantasyon çağrısı ve açık kaynak bilgisine odaklanır.

## 8. Ana kullanıcı akışları

Ayrıntılar [[10 Ürün/Kullanıcı Akışları|Kullanıcı Akışları]] notundadır.

### Aktivite kaydet

```text
Bugün → Hızlı ekle → Aktivite türü → Süre (+ isteğe bağlı ayrıntı) → Kaydet
      → Bugün listesinde anlık sonuç ve sakin başarı geri bildirimi
```

### Haftayı planla

```text
Haftam → Gün seç → Madde ekle → Kategori + başlık (+ hedef) → Kaydet
       → Bugün geldiğinde madde Bugün görünümünde
```

### Mobile instance bağlantısı

```text
Karşılama → Instance URL → Bağlantıyı doğrula → Giriş/kayıt → Bugün
```

## 9. Fonksiyonel gereksinimler

Öncelik: P0 MVP için zorunlu, P1 ilk bakım sürümü, P2 doğrulama sonrası.

### Hesap ve erişim

| ID | P | Gereksinim | Kabul özeti |
| --- | --- | --- | --- |
| AUTH-01 | P0 | Temiz instance'da ilk kullanıcı e-posta/parola ile owner hesabı oluşturabilir. | Geçersiz alanlar açıklanır; başarılı işlem oturum açar ve public kaydı kapatır. |
| AUTH-02 | P0 | Kullanıcı giriş ve çıkış yapabilir. | Oturum güvenli saklanır; çıkış korunan veriyi temizler. |
| AUTH-06 | P0 | Instance sahibi Ayarlar'dan yeni kullanıcı oluşturabilir. | Owner oturumu değişmez; yeni hesap kendi parolasıyla giriş yapar ve owner olmayan hesap yönetim yetkisi alamaz. |
| AUTH-03 | P0 | Her sorgu kullanıcı sahipliğini uygular. | Başkasına ait kimlik ile okuma/yazma 404 veya 403 döner. |
| AUTH-04 | P0 | Mobile instance URL'sini doğrular. | Geçersiz TLS/URL/health durumu anlaşılır hata verir. |
| AUTH-05 | P1 | Kullanıcı parolasını güvenli akışla değiştirebilir. | Mevcut oturum politikası açık davranır. |

### Aktivite

| ID | P | Gereksinim | Kabul özeti |
| --- | --- | --- | --- |
| ACT-01 | P0 | Aktivite oluşturma. | Tür, zaman ve pozitif süre ile kayıt oluşur. |
| ACT-02 | P0 | Yürüyüş/koşu için mesafe. | Mesafe isteğe bağlı ve pozitif olmalıdır. |
| ACT-03 | P0 | Serbest spor türü. | Kullanıcı özel adı kaydedip daha sonra görebilir. |
| ACT-04 | P0 | Listeleme ve gün detayı. | Kayıtlar kullanıcı saat dilimindeki güne göre görünür. |
| ACT-05 | P0 | Düzenleme ve silme. | Güncelleme anında yansır; silme açık onay ister. |

### Beslenme

| ID | P | Gereksinim | Kabul özeti |
| --- | --- | --- | --- |
| NUT-01 | P0 | Adlandırılmış öğün oluşturma. | Bugün varsayılan gelir; tarih ve öğün adıyla seçim adımı açılır. |
| NUT-02 | P0 | Besin kataloğunda arama ve seçim. | Gerçek API kataloğu kart/arama sonucu verir; yiyecek gramajla eklenir. |
| NUT-03 | P0 | Kalori hesabı ve özet. | Kalori backend'de 100 gram değeri ve gramajdan hesaplanır; kayıt öncesi toplam görülür. |
| NUT-04 | P0 | Öğün geçmişi ve zaman filtresi. | Bugün, son 7 gün, bu ay veya özel aralık gerçek kayıtları listeler. |
| NUT-05 | P0 | Sahiplik ve silme. | Başka kullanıcının öğünü 404 olur; onaylı silme bütün kalemleri kaldırır. |
| NUT-06 | P1 | Geçmiş değerleri koruma. | Katalog değişse bile kaydedilen ad, emoji ve kalori snapshot'ı değişmez. |

### Planlama

| ID | P | Gereksinim | Kabul özeti |
| --- | --- | --- | --- |
| PLN-01 | P0 | Haftalık planı görüntüleme. | Kullanıcı saat diliminde Pazartesi–Pazar gösterilir. |
| PLN-02 | P0 | Plan maddesi CRUD. | Kategori, gün ve başlık zorunludur. |
| PLN-03 | P0 | Tamamlama durumu. | Durum bugün ve hafta görünümünde aynı anda değişir. |
| PLN-04 | P0 | Günler arasında taşıma. | Hedef gün kaydedilir; madde kimliği korunur. |
| PLN-05 | P1 | Haftalık özet. | Tamamlanan/toplam madde ve aktivite dakikası gösterilir. |

### Ayarlar ve veri

| ID | P | Gereksinim | Kabul özeti |
| --- | --- | --- | --- |
| SET-01 | P0 | Saat dilimi. | Varsayılan istemciden önerilir, kullanıcı değiştirebilir. |
| SET-02 | P0 | Tema tercihi. | `light`, `dark`, `system`; seçim kalıcıdır ve titreme yapmaz. |
| SET-03 | P1 | Ölçü birimi. | km/mil gösterimi veri kaybı olmadan dönüşür. |
| DATA-01 | P1 | Veri dışa aktarma. | Kullanıcıya ait kayıtlar taşınabilir ve belgeli formatta iner. |

## 10. Durumlar ve hata deneyimi

Her veri yüzeyi şu durumları tasarlamalıdır:

- İlk kullanım/boş.
- Yükleniyor; mümkünse yapıyı koruyan skeleton.
- Başarılı ve güncel.
- Yeniden denenebilir ağ/sunucu hatası.
- Alan doğrulama hatası.
- Yetkisiz veya oturumu bitmiş.
- Kısmi/eski veri; offline özellik gelene kadar açıkça belirtilir.

Toast tek başına kritik bilgi taşımaz. Form hatası alanın yanında, sayfa hatası ilgili yüzey içinde gösterilir.

## 11. Platform sorumlulukları

### Landing

- Ürünün problemi, farkı ve self-host değerini açıklar.
- Çalışan ürün davranışı hakkında doğrulanmamış vaat vermez.
- Kurulum ve kaynak koda yönlendirir.

### Web

- Geniş ekranda Bugün + hafta bağlamını birlikte gösterebilir.
- Klavye ile bütün temel CRUD akışları kullanılabilir.
- Instance ile aynı origin veya belgelenmiş CORS modeli kullanır.

### Mobile

- Hızlı günlük girişe öncelik verir.
- Dar ekranda tek ana görev, bottom navigation ve sheet akışlarını kullanır.
- Self-host URL kurulumu ve bağlantı hatalarını ürünün parçası sayar.

### Backend

- Kimlik, yetki, doğrulama ve veri bütünlüğünün kaynak yeridir.
- İstemciden gelen tarih, sahiplik veya toplam değerlerine körü körüne güvenmez.
- Health, migration ve kalıcı veri sözleşmesi sunar.

## 12. Non-functional gereksinimler

| Alan | MVP hedefi |
| --- | --- |
| Performans | Yerel/normal geniş bantta temel API okumaları p95 < 500 ms; kullanıcı eylemi 100 ms içinde görsel geri bildirim üretir. |
| Erişilebilirlik | Kritik web akışları WCAG 2.2 AA hedefi; klavye ve görünür focus; mobile erişilebilir adlar. |
| Güvenlik | Parola/auth Better Auth sorumluluğunda; sahiplik kontrolü; secret doğrulama; güvenli varsayılan cookie/origin. |
| Gizlilik | Zorunlu üçüncü taraf telemetry yok; loglarda parola, token ve sağlık notu yok. |
| Güvenilirlik | Mutation atomik; migration kontrollü; çökme sonrası SQLite bütünlüğü ve yedek yolu belgeli. |
| Taşınabilirlik | Linux container üzerinde amd64/arm64 hedefi; dış yönetilen servis zorunluluğu yok. |
| Yerelleştirme | İlk ürün dili Türkçe olabilir; metinler kod içine dağılmayacak biçimde hazırlanır. |

Performans sayıları kullanıcı deneyimi hedefidir; gerçek ortam ölçümüyle revize edilir.

## 13. Başarı ölçümü

Self-host ve gizlilik ilkesi nedeniyle ölçüm önce instance sahibinin görebileceği operasyonel/ürün sinyallerine dayanır. Ayrıntılı tanımlar [[10 Ürün/Başarı Metrikleri|Başarı Metrikleri]] notundadır.

- Aktivasyon: ilk 24 saat içinde ilk aktivite veya ilk plan maddesi.
- İlk değer: hem plan hem tamamlanmış kayıt bulunan ilk gün.
- Haftalık kullanım: bir haftada en az iki farklı günde kayıt/plan etkileşimi.
- Kayıt sürtünmesi: aktivite formunu açmadan başarılı kayda kadar süre ve hata oranı; varsayılan olarak cihaz dışına gönderilmez.
- Self-host sağlık: healthcheck, migration ve yedek geri yükleme başarısı.

## 14. Riskler

| Risk | Etki | Yaklaşım |
| --- | --- | --- |
| Kapsamın fitness platformuna dönüşmesi | Basitlik ve teslim süresi kaybolur. | MVP sınırı ve P0/P1/P2 kapısı. |
| Mobile self-host auth karmaşıklığı | İlk kullanım başarısız olur. | Bağlantı doğrulama prototipi ilk dikey dilimde. |
| SQLite beklentisinin aşılması | Kilitlenme ve veri riski. | Tek-instance sınırı, kısa transaction, ölçüm ve yedekleme. |
| Sağlık dilinin tıbbi algılanması | Güven ve hukuki risk. | Tıbbi iddia yok; sade bilgilendirme. |
| Maskotun çocukça veya suçlayıcı kullanımı | Marka ciddiyeti zedelenir. | Belirli semantik roller ve içerik ilkeleri. |
| Telemetry ile self-host güveninin zedelenmesi | Ürünün farkı kaybolur. | Opt-in ve belgeli yaklaşım; varsayılan dış aktarım yok. |

## 15. Açık ürün kararları

- İlk sürüm arayüz dili yalnızca Türkçe mi, Türkçe + İngilizce mi olacak?
- Hesap oluşturma her instance'da açık mı, ilk admin tarafından davetli mi olacak?
- Kalori alanı günlük özet ve öğün kaydı olarak birlikte mi, tek modelle mi sunulacak?
- Kullanıcı veri export'u MVP P0'a çekilmeli mi?
- İlk mobile dağıtımı mağazalar üzerinden mi, geliştirici build'i olarak mı hedeflenecek?

Bu sorular uygulama başlamasını engellemiyorsa ilgili dikey dilimden önce karara bağlanır ve gerekirse ADR oluşturulur.

## 16. MVP release kapısı

[[10 Ürün/MVP Kapsamı|MVP Kapsamı]] kabul maddelerine ek olarak:

- P0 gereksinimlerin tamamının izlenebilir test veya manuel kabul kanıtı vardır.
- Kritik P0/P1 güvenlik hatası açık değildir.
- Temiz bir makinede self-host kurulumu ve upgrade provası yapılmıştır.
- Landing, belgelenmiş gerçek kurulum yoluna bağlanır.
- Light/dark ve dar/geniş ekran görsel kabul turu tamamlanmıştır.
- Vault durum notları release ile aynı gerçekliği anlatır.
