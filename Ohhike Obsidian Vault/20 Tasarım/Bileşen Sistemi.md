---
id: tasarim-bilesen-sistemi
baslik: Bileşen Sistemi
tip: tasarim
durum: planlandi
alan: tasarim
guncellenme: 2026-08-12
ozet: MVP UI bileşenlerinin varyantlarını, durumlarını, anatomisini ve shadow kullanmayan yüzey davranışını tanımlar.
---

# Bileşen Sistemi

## Ortak bileşen sözleşmesi

Her etkileşimli bileşen şu durumları tasarlar:

`default → hover (web) → focus-visible → pressed → disabled → loading → error/success gerekirse`

- Erişilebilir ad ve rol zorunludur.
- Loading layout genişliğini değiştirmez ve çift gönderimi önler.
- Disabled nedeninin açıklanması gerekiyorsa yardım metni kullanılır.
- Hover dokunmatik cihaz için zorunlu bilgi taşımaz.
- Shadow hiçbir state'te kullanılmaz.

## Button

### Varyantlar

- **Primary:** mint dolgu + koyu metin. Bir panelde ana eylem.
- **Secondary:** nötr surface + güçlü border.
- **Soft:** primary-soft yüzey + primary-emphasis içerik.
- **Ghost:** saydam; hover'da surface-subtle.
- **Destructive:** hata/silme rolü; normal ekranda primary ile yarışmaz.
- **Link:** metin içi navigasyon; button işlemi için kullanılmaz.

### Boyut

| Boyut | Yükseklik | Padding | Kullanım |
| --- | --- | --- | --- |
| sm | 32 px | 12 px | Yoğun tablo/toolbar. |
| md | 40 px | 16 px | Varsayılan web. |
| lg | 48 px | 20 px | Mobile ana eylem, landing. |

Radius 10 px. Yalnız icon button kare ve minimum 40×40; mobile 44×44.

Web uygulamasında button içeriği ikon ve metni aynı inline-flex ekseninde ortalar; SVG baseline hizasına bırakılmaz. Yalnız ikonlu eylem erişilebilir ad ve tooltip taşır.

## Input ve form alanı

Anatomi:

```text
Label + optional bilgisi
[prefix] value [suffix]
Hint veya tek error metni
```

- Yükseklik 40 px web, 48 px mobile tercih edilir.
- Surface üzerinde 1px input border; focus'ta 2px ring.
- Placeholder label yerine geçmez.
- Error border + icon/metin; girilen değer korunur.
- Unit suffix (`km`, `dk`) alanın içinde okunabilir fakat düzenlenemez.
- Textarea dikey büyüyebilir, ilk yükseklik 96–120 px.

## Select, combobox ve picker

- Az ve sabit seçenek mobile'da native picker/sheet olabilir.
- Aranabilir uzun liste combobox kullanır.
- Seçili değer label ile birlikte anlaşılır.
- Menü popover yüzeyi border ile ayrılır; shadow yoktur.

## Checkbox, radio ve switch

- Checkbox tamamlanabilir bağımsız madde içindir.
- Radio tek seçim grubudur.
- Switch anlık ayarı değiştirir; `Kaydet` gerektiren form alanında checkbox daha doğru olabilir.
- Track/ikon yanında açık label bulunur.
- Plan tamamlanması yalnız üzeri çizili metinle değil ikon + state metniyle anlaşılır.

## Card ve section

Kart yalnız şu durumlardan birini sağlıyorsa kullanılır:

- Tek tıklanabilir nesne.
- Birlikte hareket eden özet.
- Background'dan ayrılması gereken bağımsız durum.

Standart card: `surface`, 1px `border`, 14px radius, 20–24 px padding, shadow none. İç içe karttan kaçınılır; nested bölüm `surface-subtle` veya divider kullanır.

Renkli özet kartı:

- En fazla 2–3 adet dikkat alanı.
- Doygun zeminde kontrastlı foreground.
- Grafik/metric anlamı metinle belirtilir.
- Renk seçimi kategori semantiğini bozmaz.

## Navigation

- Desktop sidebar item 40–44 px yüksekliğinde, 10 px radius.
- Seçili item primary-soft + primary-emphasis; yalnız ince renk çizgisine güvenmez.
- Mobile bottom nav ikon + kısa label taşır.
- Aktif route focus state ile karıştırılmaz.
- Badge sayıları iki basamağı aşarsa `99+` veya nokta politikası belirlenir.

## Tabs ve segmented control

- Aynı bağlamdaki eş düzey görünümler için.
- Tab sayısı mobile'da 4'ü aşarsa başka bilgi mimarisi düşünülür.
- Seçili state background/border + metin ağırlığıyla belli olur.
- Segmented control gerçek filtre için kullanılabilir, dekoratif toggle değildir.

## Dialog, sheet ve popover

- Dialog geri dönüşü zor onay veya kısa odaklı form içindir.
- Mobile veri girişi sheet/fullscreen olabilir.
- Kapatma, Escape/back ve focus trap doğru çalışır.
- Overlay vardır; panel border ile ayrılır, shadow yoktur.
- Destructive dialog nesnenin adını ve sonucu açıklar.

## Toast, alert ve inline feedback

- Toast geçici ve kritik olmayan başarı için; tek başına form hatası taşımaz.
- Inline alert ilgili section içinde kalır.
- Başarı toast'ı her autosave için gösterilmez.
- Hata mesajı ne olduğunu ve kullanıcı ne yapabileceğini söyler.

## Empty state

Anatomi:

1. Opsiyonel uygun panda/illüstrasyon.
2. Bir cümle durum başlığı.
3. Kısa, yargılamayan açıklama.
4. Tek primary eylem; gerekirse secondary link.

İllüstrasyon içeriğin yaklaşık üçte birinden fazlasını kaplamaz ve bilgi yerine geçmez.

## Data display

- **Stat card:** label + metric + dönem/birim; trend varsa referans dönem açık.
- **Progress:** hedef gerçekten varsa; keyfi yüzde üretmez.
- **Liste:** günlük kayıt için varsayılan; table yalnız çok sütun gerekiyorsa.
- **Chart:** boş/az veri durumunu destekler; tooltip klavye/dokunma ile erişilebilir.
- **Calendar/week:** renkli çizgiye ek kategori adı/ikon taşır.

## Skeleton ve loading

- Skeleton gerçek layout geometrisini yaklaşık korur.
- Panda loading spinner olarak sürekli döndürülmez.
- 300 ms'den kısa işlemde gereksiz flicker yaratmamak için gecikmeli gösterim düşünülebilir.
- Global ekran bloklama yalnız ilk auth/bootstrap gibi zorunlu durumda.
