---
id: tasarim-hareket-icerik
baslik: Hareket ve İçerik Dili
tip: tasarim
durum: planlandi
alan: tasarim
guncellenme: 2026-08-11
ozet: Ohhike motion tokenlarını, panda geri bildirimini ve yargılamayan mikro metin kurallarını tanımlar.
---

# Hareket ve İçerik Dili

## Motion amacı

Hareket yalnız üç iş yapar:

1. State değişimini görünür kılmak.
2. Kullanıcının dikkatini doğru yere taşımak.
3. Küçük başarıyı sıcak biçimde onaylamak.

Dekoratif sürekli hareket, parallax ve görev geciktiren kutlama yoktur.

## Süreler

| Token | Süre | Kullanım |
| --- | --- | --- |
| Fast | 120 ms | Hover, press, renk/border. |
| Normal | 180 ms | Menu, tooltip, küçük expand. |
| Slow | 260 ms | Sheet/dialog giriş-çıkış. |

Standart easing `cubic-bezier(0.2, 0, 0, 1)`. Exit animasyonu girişten eşit veya kısa olur. Reduced motion'da süre 0'a iner; state bilgisi kaybolmaz.

Landing gibi pazarlama yüzeylerindeki tek seferlik viewport reveal'ları etkileşim state'i değildir; daha sakin algılanması için en fazla `420 ms` ve `90/180 ms` stagger kullanabilir. Hover, press, menü ve disclosure etkileşimleri temel token sürelerinde kalır.

Landing ilk viewport'u scroll reveal'dan ayrı bir giriş sırası kullanabilir: navigasyon, başlık, açıklama, ana eylem ve ürün sahnesi aynı anda parlamaz; anlam sırasıyla ve kısa örtüşmelerle görünür. Başlangıç state'i ilk paint öncesinde kurulmalı, render edilmiş içerik sonradan gizlenmemelidir.

## Animasyon kuralları

- Transform ve opacity tercih edilir; layout thrash yaratılmaz.
- Listeye eklenen öğe kısa highlight alabilir, sıçramaz.
- Tamamlanan plan maddesi state değiştirir; uzun confetti yalnız önemli milestone ve kullanıcı hareket tercihine bağlı olabilir.
- Loading spinner yalnız süresi bilinmeyen küçük alan; belirli ilerlemede progress kullanılır.
- Panda GIF/loop yerine çoğunlukla statik pozdur.

## Marka sesi

Ohhike:

- Kısa ve doğrudan konuşur.
- Teknik kullanıcıya saygı duyar, açıklamayı saklamaz.
- Emir vermek yerine seçenek ve küçük adım önerir.
- Tıbbi otorite gibi konuşmaz.
- Başarısızlık, tembellik veya beden üzerinden utandırmaz.

## Mikro metin örnekleri

| Durum | Kullan | Kaçın |
| --- | --- | --- |
| Boş bugün | “Bugün için küçük bir adım ekleyelim.” | “Bugün hiçbir şey yapmadın.” |
| Geri dönüş | “Buradan yeniden başlayabilirsin.” | “3 günlük serini kaybettin.” |
| Başarı | “Kaydedildi. Güzel iş.” | “Efsanesin! 1000 kalori yaktın!” |
| Ağ hatası | “Instance'a ulaşamadık. Adresi ve bağlantını kontrol et.” | “Bir şeyler yanlış gitti.” |
| Silme | “Bu koşu kaydını silmek istiyor musun?” | “Emin misin?” |
| Dinlenme | “Dinlenme de planın bir parçası olabilir.” | “Hedefini kaçırdın.” |

## Hata yazımı

İyi hata metni üç parçayı gerektiği kadar taşır:

1. Ne olmadı?
2. Veri/işlem korundu mu?
3. Kullanıcı şimdi ne yapabilir?

Teknik ayrıntı operatör loguna/request ID'ye bırakılır. Kullanıcıya stack trace veya SQL gösterilmez.

## Panda poz eşlemesi

- `hazirlik`, `elleIsaretEtme`: onboarding ve ilk eylem.
- `kosu`, `suIcme`: aktivite önerisi.
- `basardin`, `kutlama`, `kalpTutma`: sakin başarı/milestone.
- `dinlenme`, `esnemee`, `uykuu`: dinlenme ve boş durum.
- `harita`: haftalık plan veya navigasyon.
- `utanma`: kullanıcı hatası için kullanılmaz; marka içeriğinde çok dikkatli değerlendirilir.
