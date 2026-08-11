---
id: tasarim-tema-erisilebilirlik
baslik: Tema ve Erişilebilirlik
tip: tasarim
durum: planlandi
alan: tasarim
guncellenme: 2026-08-11
ozet: Light, dark ve system tema davranışıyla erişilebilirlik test ve uygulama sözleşmesini tanımlar.
---

# Tema ve Erişilebilirlik

## Tema modeli

Kullanıcı tercihi üç değer taşır:

- `system`: işletim sistemi tercihini canlı izler.
- `light`: açık tema sabit.
- `dark`: koyu tema sabit.

Çözümlenmiş tema ayrı state olabilir fakat kalıcı kullanıcı tercihini ezmez.

## Web uygulaması

1. İlk HTML paint öncesi küçük bootstrap script local preference + `prefers-color-scheme` sonucunu belirler.
2. `<html data-theme="light|dark">` ve `color-scheme` uygulanır.
3. Oturum açıldıktan sonra server preference ile senkronize edilir; ilk paint titremesi en aza indirilir.
4. Tema değişimi bütün semantik tokenları anında değiştirir; büyük dekoratif animasyon yapılmaz.

Landing, sistem temasını varsayılan izleyebilir ve ayrı kullanıcı hesabı gerektirmez.

## Mobile uygulaması

- `Appearance`/sistem color scheme izlenir.
- Kullanıcı tercihi güvenli olmayan bir secret değildir; yerel persistence uygundur ve hesap tercihiyle senkronize edilebilir.
- Status bar, navigation container, splash ve native modal temayla uyumlu olur.
- İlk frame'de yanlış tema parlaması kabul edilmez.

## Dark tema ilkeleri

- Saf siyah geniş background kullanılmaz; `#0b1210` canvas ve `#111b17` surface ayrımı korunur.
- Beyaz yüzeyi ters çevirmek yerine her semantik rol için dark değer vardır.
- Doygun primary büyük alanlarda göz yormayacak şekilde soft yüzeyle dengelenir.
- Görseller dark zeminde beyaz halo veya keskin PNG kenarı açısından test edilir.
- Shadow olmadığı için border dark temada özellikle önemlidir.

## Kontrast hedefi

- Normal metin: en az 4.5:1.
- Büyük metin: en az 3:1.
- UI component sınırı, focus ve anlamlı ikon: en az 3:1 hedefi.
- Placeholder ve disabled kritik bilgi değildir; label ve sebep ayrıca görünür.
- Marka rengi başarısız olursa marka değerini zorlamak yerine semantik `primary-emphasis` kullanılır.

## Klavye ve focus

- DOM sırası görsel sırayı izler.
- Skip link app/landing ana içeriğine ulaşır.
- Focus-visible 2px ring + yeterli offset; border ile birleşmez.
- Modal focus trap, açan öğeye geri dönüş ve Escape kapatma sağlar.
- Drag/drop tek yöntem değildir; plan maddesi taşıma menü/klavye alternatifi sunar.

## Screen reader

- Icon button erişilebilir ad taşır; dekoratif ikon hidden olur.
- Form error input ile programatik ilişkilidir.
- Dinamik kaydetme sonucu gerektiği kadar canlı region ile bildirilir; her değişiklik anons edilmez.
- Grafik için kısa özet veya erişilebilir veri tablosu bulunur.
- Plan tamamlanması checkbox state veya eşdeğer semantikle duyurulur.

## Motion ve bilişsel erişim

- `prefers-reduced-motion` duration tokenlarını sıfırlar veya anlamlı minimuma indirir.
- Otomatik kayan carousel, parallax ve sürekli dekoratif hareket yoktur.
- Başarı animasyonu içerik okumayı veya sonraki eylemi engellemez.
- Form bir anda çok alan göstermez; gruplar ve açık label kullanır.

## Boyut ve ölçek

- Web 200% zoom'da kritik işlev kaybolmaz.
- Mobile sistem font büyütme temel akışta desteklenir; sabit yükseklik metni kesmez.
- Touch target en az 44×44 pt.
- Metin görsel içine gömülmez; logo yazısı haricinde içerik HTML/native text'tir.

## Kabul matrisi

Her P0 ekran:

| Kontrol | Light | Dark | Mobile | Web |
| --- | --- | --- | --- | --- |
| Kontrast otomasyonu + manuel kritik çift | ✓ | ✓ | ✓ | ✓ |
| Klavye/focus | — | — | N/A | ✓ |
| Screen reader ad/rol/state | ✓ | ✓ | ✓ | ✓ |
| 200% zoom veya font scaling | ✓ | ✓ | ✓ | ✓ |
| Reduced motion | ✓ | ✓ | ✓ | ✓ |
| Error/empty/loading/success | ✓ | ✓ | ✓ | ✓ |

Renk tokenı değişikliği bütün bu matrisi yeniden tetikler.
