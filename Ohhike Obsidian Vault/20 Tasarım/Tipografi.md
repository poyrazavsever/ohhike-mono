---
id: tasarim-tipografi
baslik: Tipografi
tip: tasarim
durum: planlandi
alan: tasarim
guncellenme: 2026-08-11
ozet: Ohhike font ailesini, yazı ölçeğini, semantik metin stillerini ve sayı kullanımını tanımlar.
---

# Tipografi

## Font ailesi

Birincil UI fontu **Manrope** olarak planlanır. Modern ve hafif yuvarlak karakteri panda markasıyla uyumludur; başlık ve gövde için tek aile kullanmak sistemi sade tutar.

```css
font-family: "Manrope", "Inter", ui-sans-serif, system-ui, sans-serif;
```

- Üretim web build'inde gerekli WOFF2 dosyaları self-host edilir; Google Fonts runtime çağrısı zorunlu değildir.
- Mobile font dosyası app bundle'a eklenir.
- Font yüklenene kadar system fallback layout'u kırmamalıdır.
- Kod, instance URL ve teknik değerlerde monospace yalnız gerçekten faydalıysa kullanılır.

Font dosyası/lisans ve gerçek Türkçe glyph render'ı uygulama bootstrap'ında doğrulanmadan asset eklenmiş sayılmaz.

## Ağırlıklar

| Token | Değer | Kullanım |
| --- | --- | --- |
| Regular | 400 | Gövde, yardımcı metin. |
| Medium | 500 | Label, navigasyon, ikincil vurgu. |
| Semibold | 600 | Buton, kart/section başlığı. |
| Bold | 700 | Sayfa başlığı, büyük metrik. |

800/900 kullanılmaz. Hiyerarşi yalnız kalınlıkla kurulmaz.

## Ölçek

| Token | Boyut | Line-height | Örnek kullanım |
| --- | --- | --- | --- |
| `xs` | 12 | 1.55 | Badge, kısa metadata; ana içerik değil. |
| `sm` | 14 | 1.55 | Yardımcı metin, table, input hint. |
| `md` | 16 | 1.55 | Varsayılan body ve input. |
| `lg` | 18 | 1.5 | Öne çıkan body, kart başlığı. |
| `xl` | 20 | 1.3 | Section başlığı. |
| `2xl` | 24 | 1.3 | Mobile sayfa, desktop panel başlığı. |
| `3xl` | 30 | 1.2 | Desktop sayfa başlığı. |
| `4xl` | 36 | 1.2 | Landing bölüm başlığı. |
| `display` | 48 | 1.2 | Landing hero; responsive küçülür. |

Mobile body 16 pt kalır. Kullanıcının sistem font scaling ayarı mümkün olduğunca engellenmez.

## Semantik stiller

| Stil | Token birleşimi |
| --- | --- |
| Display | 48/1.2, 700, sıkı letter spacing. |
| Page title | 30/1.2 desktop, 24/1.3 mobile, 700. |
| Section title | 20/1.3, 600–700. |
| Card title | 16–18/1.3, 600. |
| Body | 16/1.55, 400. |
| Body small | 14/1.55, 400. |
| Label | 14/1.3, 600. |
| Button | 14–16/1, 600. |
| Caption | 12/1.55, 500; kritik bilgi için kullanılmaz. |
| Metric | 30–36/1.2, 700, tabular numbers. |

## Okunabilirlik

- Gövde satırı ideal 55–75 karakter; form/ayar metni daha kısa tutulur.
- Uzun doküman metninde `leading-relaxed` kullanılabilir.
- Tümü büyük harf yalnız çok kısa label'da ve gerekçeyle; Türkçe locale dönüşümüne dikkat edilir.
- Letter spacing body'de değiştirilmez; display'de en fazla hafif negatif olabilir.
- Link yalnız renkle değil underline veya bağlamla anlaşılır.

## Sayılar ve sağlık verisi

- Süre, mesafe, kalori ve grafik eksenlerinde `font-variant-numeric: tabular-nums`.
- Birim sayıdan kopmaz: `4,2 km`, `45 dk`.
- Locale biçimi korunur; depolama biçimi ekrana doğrudan basılmaz.
- Büyük metrik bağlam label'ı olmadan gösterilmez.
