---
id: tasarim-gorsel-varlik-envanteri
baslik: Görsel Varlık Envanteri
tip: tasarim
durum: aktif
alan: tasarim
guncellenme: 2026-12-31
ozet: assets altındaki logo, panda maskot ve arka plan kaynaklarının envanterini tutar.
---

# Görsel Varlık Envanteri

Kaynak görseller kökteki `assets/` dizininde korunur. Uygulama için optimize edilmiş kopyalar ileride build akışında üretilir; kaynak PNG'lerin üzerine yazılmaz.

## Logo

- `assets/logo/logoIcon.png` — 1563×1563, saydam zeminli panda başı.
- `assets/logo/logoWtext.png` — 9365×2752, saydam zeminli panda ve Ohhike yazısı.
- `assets/logo/logoWtextWhite.png` — 9365×2752, koyu yüzey için beyaz `OH` ve yeşil `HIKE` yazılı saydam kaynak logo.
- `assets/logo/logoWtext-web.png` ve `logoWtextWhite-web.png` — Web/README için 1200px genişlikte optimize light/dark türevler.
- `src-website/apps/site/public/assets/logo-ohhike.png` ve `logo-ohhike-white.png` — Landing için 480px genişlikte optimize light/dark türevler.
- `src-mobile/apps/web/public/favicon.png`, `apple-touch-icon.png`, `icon-192.png` ve `icon-512.png` — Web App tarayıcı sekmesi, ana ekran kısayolu ve manifest için panda ikon türevleri.

Light temada koyu yazılı kaynak, dark temada beyaz yazılı kaynak doğrudan kullanılır. Dark logoya CSS `filter` uygulanmaz; uygulama temasına göre asset değiştirilir. README, GitHub'ın `prefers-color-scheme` desteğiyle aynı iki türevi seçer.

## Maskotlar

`alinTeriSilme`, `basardin`, `dinlenme`, `elleIsaretEtme`, `esnemee`, `gozetleme`, `harita`, `hazirlik`, `kalpTutma`, `kosu`, `kutlama`, `suIcme`, `utanma`, `uykuu` pozları bulunur. Dosyalar 500×500 veya 1024×1024 PNG ve saydam zeminlidir.

Önerilen semantik kullanım:

- Başlangıç/yönlendirme: `hazirlik`, `harita`, `elleIsaretEtme`.
- Aktivite: `kosu`, `suIcme`, `alinTeriSilme`.
- Olumlu geri bildirim: `basardin`, `kutlama`, `kalpTutma`.
- Dinlenme ve boş durum: `dinlenme`, `esnemee`, `uykuu`.
- Hata mesajlarında `utanma` kullanılsa bile kullanıcı suçlanmamalıdır.

## Arka planlar

`assets/arkaplanlar/` altında yedi adet 1024×1024 ve üç adet 1280×720 RGB illüstrasyon vardır. Açık zemin, yeşil tepeler ve şehir/doğa silüetleri landing hero, onboarding veya boş durumlarda adaydır. Metin bindirilmeden önce her görsel için gerçek kontrast kontrolü yapılır.
