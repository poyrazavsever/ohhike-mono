---
id: tasarim-prensipleri
baslik: Tasarım Prensipleri
tip: tasarim
durum: aktif
alan: tasarim
guncellenme: 2026-08-11
ozet: Ohhike deneyiminin ürün, görsel, etkileşim ve erişilebilirlik ilkelerini tanımlar.
---

# Tasarım Prensipleri

## 1. Hareketi kolaylaştır, ekran süresini değil

Ohhike'ın amacı kullanıcıyı uygulamada tutmak değil, kayıt işini bitirip hareket etmesini sağlamaktır. Günlük ana işlem az alan, net varsayılan ve kısa geri bildirimle tamamlanır.

Karar testi: Bu öğe görevi hızlandırıyor mu, yoksa yalnızca dashboard'u dolu mu gösteriyor?

## 2. Bugün önce gelir

Ana ekranda önce bugünün planı ve hızlı kayıt görünür. Haftalık istatistik, geçmiş ve ayarlar ikincil hiyerarşidedir. Kullanıcı uygulamayı açtığında “şimdi ne yapmalıyım?” sorusunu cevaplayabilmelidir.

## 3. Düz ama sınırsız değil

Shadow kullanılmaz. Hiyerarşi şu sırayla kurulur:

1. Spacing ve hizalama.
2. Tipografi boyutu/ağırlığı.
3. Surface tonu.
4. İnce border.
5. Yalnızca gerekliyse renk bloğu.

Her içeriği karta koymak yerine section ve divider kullanılabilir.

## 4. Kayıt eşiğini düşük tut

- Zorunlu alan sayısı minimumdur.
- İleri ayrıntılar progressive disclosure ile açılır.
- Mantıklı tarih/saat ve son seçim varsayılanı sunulur.
- Form hatasında değer kaybolmaz.
- Kaydet eylemi başparmak/klavye ile kolay erişilir.

## 5. Yargılama, yeniden başlat

Boş günler başarısızlık değildir. Streak kaybı, kırmızı suçluluk mesajı veya utandıran panda kullanılmaz. Dil; küçük adım, dinlenme ve yeniden başlama hakkını destekler.

## 6. Rengi kontrollü kullan

Ana marka yeşili primary eylem ve seçili durum içindir. Turuncu ikincil enerji vurgusudur. Grafik paleti yalnız veri serilerini ayırır. Büyük doygun kartlar bir ekranda en fazla birkaç vurgu alanında bulunur.

## 7. Veriyi dürüst göster

- Eksik beslenme verisi `0` gibi gösterilmez.
- Tahmin ile kullanıcı girdisi ayrılır.
- Grafik, eksen/period ve birimi açıklar.
- Tıbbi çıkarım veya yapay sağlık skoru üretilmez.
- Başarı yalnız tek sayı veya renge indirgenmez.

## 8. Aynı ürün, platforma uygun davranış

Terimler, renk rolleri ve bilgi mimarisi web/mobile arasında aynıdır. Navigasyon, picker, modal/sheet ve gesture platform normlarına uyarlanır. Desktop ekran mobile sıkıştırılmaz.

## 9. Erişilebilirlik bileşenin parçasıdır

- Kritik metin/ikon WCAG 2.2 AA kontrast hedefler.
- Web'de tüm ana akış klavye ile tamamlanır.
- Görünür focus ring layout'u bozmaz.
- Mobile dokunma hedefi en az 44×44 pt, web pointer hedefi tercihen en az 40×40 px.
- Reduced motion, 200% zoom, font scaling ve ekran okuyucu etiketleri tasarım kabulünün parçasıdır.
- Durum yalnız renk veya hareketle anlatılmaz.

## 10. Panda bir yardımcıdır

Maskot şu yerlerde değerlidir:

- Onboarding ve instance bağlantı yönlendirmesi.
- İlk boş durum.
- Sakin başarı ve milestone.
- Dinlenme/geri dönüş mesajı.

Yoğun veri tablosu, her kart başlığı veya kritik hata üzerinde panda kullanılmaz. Kritik hata önce çözümü açıklar.
