---
id: tasarim-design-system-genel
baslik: Design System - Genel Bakış
tip: tasarim
durum: planlandi
alan: tasarim
guncellenme: 2026-12-31
ozet: Ohhike görsel yönünü, kaynak tokenları, platform paylaşımını ve tasarım karar sırasını bir araya getirir.
---

# Design System - Genel Bakış

## Tasarım karakteri

Ohhike arayüzü **sakin, enerjik, yalın ve insani** görünür. Sağlık ürünü ciddiyetini korurken kurumsal veya klinik soğukluğa düşmez. Panda maskot ve canlı yeşil enerji verir; veri yüzeyleri sessiz ve okunaklı kalır.

Kısa tarif:

> Geniş boşluk + düz yüzey + ince border + hafif köşe + güçlü tipografik hiyerarşi + kontrollü renk bloğu.

## Referans görselden alınan yön

Referans dashboard şu nitelikler için kullanılır:

- Sol navigasyon, ana içerik ve ikincil bağlam arasında net kolon ayrımı.
- Büyük başlık, sakin metadata ve renkli özet kartlarıyla hiyerarşi.
- Bol beyaz alan ve az sayıda eşzamanlı eylem.
- Kartları derin gölge yerine yüzey rengi ve boşlukla ayırma.
- Mor, turuncu ve mavi gibi yardımcı renkleri kategori/veri ayrımı için kullanma.
- Yumuşak köşeli ama kapsülleşmeyen kontroller.

Kopyalanmayacak noktalar:

- Referanstaki yoğun gölgeler Ohhike'ta kullanılmaz.
- Her kart farklı doygun renge boyanmaz; ana marka mint/yeşil kalır.
- Desktop yerleşimi mobile'a küçültülmez; mobile tek kolon ve platform navigasyonu kullanır.
- Düşük kontrastlı gri metin veya aşırı küçük tipografi alınmaz.

## Değişmez görsel kurallar

1. **Shadow yok:** `box-shadow`, elevation ve dekoratif blur ile katman üretilmez.
2. **Hafif rounded:** çoğu kontrol `10px`, kart `14px`, büyük hero/panel en fazla `18px`.
3. **Border önce:** kart ayrımı 1px border, yüzey tonu veya spacing ile yapılır.
4. **Bir ana eylem:** bir panelde bir dolu primary buton; diğerleri outline/ghost.
5. **Renk semantiktir:** yeşil ana eylem, turuncu sıcak vurgu; durum renkleri rol dışı kullanılmaz.
6. **Light/dark eşdeğer:** koyu tema ayrı palettir, açık temanın ters çevrilmiş hali değildir.
7. **Maskot kontrollü:** her ekranda dekor değil; onboarding, empty state ve başarı anlarında.
8. **Yoğunluk düşük:** kullanıcı günlük kayıt yaparken gereksiz dashboard widget'larıyla çevrilmez.

## Kaynak sırası

```text
Vault design system notları
  → src-mobile/packages/design-tokens/src/tokens.json (platform bağımsız değer)
  → src-mobile/packages/design-tokens/src/tokens.css (web semantik token)
  → web/mobile tema adaptörü
  → UI bileşenleri
  → ürün ekranları
```

Figma veya başka tasarım aracı eklenirse tokenların kaynak sahipliği ayrıca kararlaştırılır; aynı değerin iki elle yönetilen kaynağı olmaz.

## Doküman haritası

- [[20 Tasarım/Tasarım Prensipleri|Tasarım Prensipleri]] — deneyim kararları.
- [[20 Tasarım/Renk Sistemi|Renk Sistemi]] — light/dark ve semantik renk.
- [[20 Tasarım/Tipografi|Tipografi]] — font, ölçek ve metin stilleri.
- [[20 Tasarım/Yerleşim ve Responsive Sistem|Yerleşim ve Responsive Sistem]] — grid, spacing ve platform davranışı.
- [[20 Tasarım/Bileşen Sistemi|Bileşen Sistemi]] — temel bileşen anatomisi ve durumları.
- [[20 Tasarım/Tema ve Erişilebilirlik|Tema ve Erişilebilirlik]] — tema uygulaması ve kabul kapısı.
- [[20 Tasarım/Hareket ve İçerik Dili|Hareket ve İçerik Dili]] — motion, geri bildirim ve mikro metin.
- [[20 Tasarım/Görsel Varlık Envanteri|Görsel Varlık Envanteri]] — logo, panda ve arka planlar.

## Platform paylaşımı

- Web/landing aynı CSS token ve gerektiğinde `@ohhike/ui` bileşenlerini paylaşır.
- Mobile `tokens.json` değerlerinden tema nesnesi üretir; DOM bileşeni paylaşmaz.
- Semantik adlar bütün platformlarda aynıdır: `background`, `surface`, `foreground`, `primary`, `border`, `destructive`.
- Platform native davranışı korunur: web focus ring, mobile press feedback ve erişilebilirlik API'leri farklı uygulanabilir.

## Tasarım kabul soruları

Bir ekran onaylanmadan önce:

- İlk bakışta ana görev ve ana eylem belli mi?
- Border kaldırılınca bilgi gruplaması spacing ile hâlâ anlaşılır mı?
- Shadow olmadan katmanlar doğru mu?
- Light ve dark temada aynı hiyerarşi korunuyor mu?
- Renk kapatıldığında durum metin/ikonla anlaşılır mı?
- 200% zoom, klavye ve dar ekran akışı bozuluyor mu?
- Maskot kullanıcıya yardımcı mı, yoksa alan mı kaplıyor?
