---
id: tasarim-yerlesim-responsive
baslik: Yerleşim ve Responsive Sistem
tip: tasarim
durum: planlandi
alan: tasarim
guncellenme: 2026-08-12
ozet: Ohhike spacing, grid, container, navigasyon ve mobile/desktop adaptasyon kurallarını tanımlar.
---

# Yerleşim ve Responsive Sistem

## 4px spacing tabanı

Kullanılan ana değerler: `4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96`.

| Bağlam | Öneri |
| --- | --- |
| İkon–label | 8 px |
| Form label–input | 8 px |
| İçerik satırları | 12–16 px |
| Button yatay padding | 16–20 px |
| Card padding | 16 px compact, 20–24 px normal |
| Section arası | 32–48 px |
| Landing büyük bölüm | 64–96 px |

Rastgele 13/18/22 px spacing eklenmez; optik düzeltme açık gerekçeyle istisnadır.

## Köşe sistemi

| Token | Değer | Kullanım |
| --- | --- | --- |
| `radius-xs` | 4 px | Checkbox içi, küçük işaret. |
| `radius-sm` | 6 px | Badge, küçük control. |
| `radius-md` | 10 px | Button, input, menu item. |
| `radius-lg` | 14 px | Card, dialog, sheet üst köşesi. |
| `radius-xl` | 18 px | Hero/empty state gibi büyük marka yüzeyi. |
| `radius-full` | Tam | Avatar, status dot, gerçek pill/chip. |

İç bileşenin radius'u dış container'dan küçük olur. Her rectangle pill yapılmaz.

## Web breakpoint yaklaşımı

Breakpoint içerik kırıldığı yerde seçilir; başlangıç referansı:

| Ad | Alt sınır | Davranış |
| --- | --- | --- |
| Mobile | 0 | Tek kolon, bottom navigation, tam genişlik form. |
| Tablet | 768 px | İki kolon aday, daha geniş dialog. |
| Desktop | 1024 px | Sol sidebar + ana içerik. |
| Wide | 1280 px | Ana içerik + opsiyonel sağ bağlam paneli. |

## App shell

### Desktop

```text
┌──────────────┬──────────────────────────┬──────────────────┐
│ Sidebar 240  │ Main fluid max ~900      │ Context 280–320  │
│              │                          │ (yalnız faydalıysa)│
└──────────────┴──────────────────────────┴──────────────────┘
```

- Web uygulamasında header ve ana içerik aynı container'ı kullanır; geniş ekran üst sınırı 1536 px'tir.
- Uygulama header'ı ile ilk sayfa içeriği arasındaki varsayılan boşluk desktop'ta 24 px, mobile'da 16 px'tir.
- Sidebar border ile ayrılır, shadow kullanmaz.
- Sağ panel her sayfada zorunlu değildir; Bugün'de hafta özeti olabilir.
- Header sticky olacaksa yüzey + alt border kullanır.

### Tablet

- Sidebar daraltılabilir rail veya sheet olur.
- Sağ context ana akış altına taşınır.
- Formlar gereksiz üç kolona bölünmez.

### Mobile

- Bottom navigation en fazla 4–5 üst seviye hedef taşır.
- Ana içerik yatay 16 px padding; büyük ekran mobile'da 20–24 olabilir.
- Hızlı ekle floating gölgeli FAB olmak zorunda değildir; bottom bar primary eylemi veya görünür button kullanılır.
- Haftalık plan yedi dar kolon yerine gün seçici + seçili gün listesi kullanır.
- Web Haftam ara davranışı geniş ekranda 7, laptop/tablet aralığında 2, dar ekranda 1 kolon kullanır; gün başlığı ve ekleme aksiyonu dar kartta taşmaz.
- Dialog yerine platforma uygun sheet/fullscreen akış tercih edilebilir.

## Grid

- Landing: 12 kolon; içerik max 1280 px, 24–32 px gutter.
- App desktop: shell kolonları + ana alanda 12 kolon veya CSS grid.
- Form: okunabilir max 640 px; tek satır ilişkili kısa alanlar dışında tek kolon.
- Dashboard metrikleri: auto-fit minmax; kart min genişliği 180–220 px.

## Dikey ritim

Sayfa sırası:

```text
Page header
  24–32
Primary summary/action
  32–48
Main sections
```

Section başlığı ile içerik 12–16 px; section'lar arası 32–48 px. Divider varsa etrafında yeterli boşluk bırakılır.

## Safe area ve input

- Mobile top/bottom safe area hesaba katılır.
- Klavye açıldığında aktif input ve kaydet eylemi görünür kalır.
- Sticky bottom action, içerik sonunu kapatmaz.
- Landscape zorunlu bir özel tasarım değil, bozulmama kabulüdür.

## Responsive kabul

Minimum test genişlikleri: 320, 375, 768, 1024, 1280, 1440 ve 1536 px. Ayrıca 200% browser zoom ve mobile font scaling kontrol edilir. Horizontal scroll yalnız gerçek tablo/grafik yüzeyinde bilinçli olabilir.
