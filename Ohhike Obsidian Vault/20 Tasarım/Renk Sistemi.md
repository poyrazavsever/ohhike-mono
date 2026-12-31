---
id: tasarim-renk-sistemi
baslik: Renk Sistemi
tip: tasarim
durum: aktif
alan: tasarim
guncellenme: 2026-12-31
ozet: Ohhike light/dark semantik renk tokenlarını, kullanım kurallarını ve grafik yardımcı paletini tanımlar.
---

# Renk Sistemi

Kod kaynağı `src-mobile/packages/design-tokens/src/tokens.css` ve platform bağımsız `tokens.json` dosyalarıdır. Bileşenler hex değerini doğrudan kullanmaz.

## Marka çekirdeği

| Rol | Light ana | Dark ana | Kullanım |
| --- | --- | --- | --- |
| Primary | `#16e68c` | `#25e89b` | Ana eylem, seçili state, ilerleme. |
| Primary foreground | `#063725` | `#052e20` | Primary dolgu üzerindeki yazı/ikon. |
| Primary emphasis | `#087a4b` | `#63f2bd` | Nötr yüzey üstünde erişilebilir yeşil metin/ikon. |
| Secondary | `#ffb067` | `#ffb067` | Sıcak vurgu ve kontrollü ikincil alan. |
| Secondary foreground | `#4c2500` | `#2d1600` | Turuncu dolgu üstündeki içerik. |

`primary` açık zeminde küçük metin rengi olarak kullanılmaz; kontrast için `primary-emphasis` kullanılır. Primary buton her iki temada koyu foreground taşır.

## Yüzey hiyerarşisi

| Semantik token | Light | Dark | Rol |
| --- | --- | --- | --- |
| `background` | `#f7faf8` | `#0b1210` | Uygulama canvas. |
| `surface/card` | `#ffffff` | `#111b17` | İçerik paneli. |
| `surface-subtle` | `#f0f5f2` | `#17231e` | Gruplanmış nötr alan. |
| `surface-tinted` | `#f0fbf6` | `#10271d` | Hafif marka vurgusu. |
| `sidebar` | `#fbfdfc` | `#0e1713` | Desktop navigasyon zemini. |
| `foreground` | `#1e293b` | `#e6efeb` | Ana içerik. |
| `muted-foreground` | `#5f6f80` | `#9fb0a8` | İkincil metin. |
| `border` | `#dbe5ec` | `#2a3932` | Normal ayırıcı. |
| `border-strong` | `#bdcbd5` | `#40534a` | Aktif/önemli sınır. |
| `input` | `#8295a2` | `#5a7065` | Kontrol sınırı; yüzeye karşı en az 3:1 hedefler. |

Kart ile background farkı kontrast olarak yetersizse shadow eklenmez; border veya spacing güçlendirilir.

## Durum renkleri

| Rol | Light ana / soft | Dark ana / soft |
| --- | --- | --- |
| Success | `#22c55e` / `#dcfce7` | `#4ade80` / `#12351f` |
| Warning | `#f59e0b` / `#fef3c7` | `#fbbf24` / `#3b2d0d` |
| Info | `#38bdf8` / `#e0f2fe` | `#38bdf8` / `#102f40` |
| Destructive | `#ef4444` / `#fee2e2` | `#f87171` / `#3f1919` |

Durum yüzeyinde ana renk yerine soft yüzey + foreground kombinasyonu tercih edilir. Destructive yalnız hata/silme; turuncu yalnız dekor olduğu için warning yerine geçmez.

## Grafik paleti

Grafik ve kategori ayrımı için altı renk vardır: yeşil, turuncu, mavi, mor, gül ve amber. Bu renkler sırayla kullanılır; aynı grafikte mümkünse dört seriyi aşılmaz.

- Renk tek başına legend değildir; etiket, desen/nokta biçimi veya direkt label gerekir.
- Kategori rengi global anlama sahipse her ekranda aynı kalır.
- Büyük dolgu yerine çizgi, nokta veya soft tint kullanılır.
- Primary ve success aynı anda karşılaştırma serisi olarak kullanılmaz; görsel olarak karışabilir.

## State üretimi

- Hover ayrı token kullanır; opacity düşürmek varsayılan yöntem değildir.
- Pressed, hover'dan biraz daha koyu/açık net state'tir.
- Disabled; düşük kontrastlı ama hâlâ okunabilir nötr yüzeydir, sadece opacity ile bütün component silikleştirilmez.
- Focus `ring` tokenıyla minimum 2px dış çizgidir ve border'dan ayırt edilir.

## Tema testi

Her renk kombinasyonu gerçek text boyutunda kontrast aracında test edilir. Özellikle primary, secondary, muted text, border ve chart label'ları sadece palet değerine bakılarak onaylanmaz.
