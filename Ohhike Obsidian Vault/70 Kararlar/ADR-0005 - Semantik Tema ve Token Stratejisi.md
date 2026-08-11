---
id: adr-0005-tema-token
baslik: ADR-0005 - Semantik Tema ve Token Stratejisi
tip: karar
durum: aktif
alan: tasarim
guncellenme: 2026-08-11
ozet: Light/dark temaların semantik tokenlarla web ve mobile arasında paylaşılması kararını kaydeder.
---

# ADR-0005 - Semantik Tema ve Token Stratejisi

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Ohhike landing, web ve React Native yüzeylerinde aynı marka ve durum anlamlarını korumalıdır. Ham hex değerleri veya `green-500` gibi görsel adlar bileşenlere dağılırsa dark tema, kontrast düzeltmesi ve marka değişikliği maliyetli olur. Web CSS değişkenleri React Native tarafından doğrudan tüketilemez.

## Karar

Renk, tipografi, spacing, radius ve motion değerleri `@ohhike/design-tokens` paketinde tutulacaktır. Platform bağımsız `tokens.json` değer kaynağı, web için `tokens.css` semantik değişkenleri bulunur. Bileşenler `primary`, `surface`, `foreground`, `border`, `destructive` gibi kullanım rolünü tüketir.

Tema tercihi `system`, `light` veya `dark` olur. Dark tema semantik token başına ayrı değer taşır. Tasarımda shadow/elevation kullanılmaz; derinlik surface, border ve spacing ile kurulur.

## Sonuçlar

- Web ve mobile aynı anlamları farklı platform adaptörleriyle paylaşır.
- Dark tema ham renk tersine çevirmesi olmadan kontrol edilir.
- Bir kontrast düzeltmesi tüketici bileşenleri değiştirmeden yapılabilir.
- Token schema ve CSS çıktısının zamanla ayrışmaması için build/test otomasyonu gerekecektir.
- Figma gibi araç eklenirse hangi kaynağın üretici olduğu ayrıca belirlenmelidir.
- Platforma özgü component yapısı paylaşılmaz; yalnız tasarım dili paylaşılır.

## Alternatifler

- Yalnız CSS variables: web için basit, React Native paylaşımı zayıf.
- Ham Tailwind/renk scale kullanımı: hızlıdır, semantik tema kararlarını bileşenlere dağıtır.
- Ortak cross-platform component kütüphanesi: tam görsel birlik sağlar, fakat web ve native davranışlarını gereksiz bağlayabilir.
