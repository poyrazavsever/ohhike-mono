---
id: plan-mvp-yol-haritasi
baslik: Plan - MVP Yol Haritası
tip: plan
durum: planlandi
alan: genel
guncellenme: 2026-12-31
ozet: Ohhike MVP'yi Web ve API'den başlayıp Landing ve Mobile ile devam eden bağımlılık sıralı fazlara böler.
---

# Plan - MVP Yol Haritası

> Self-host ve açık kaynakla ilgili bölümler [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]] ile geçersizdir. Güncel yol: [[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]].

## Bağlayıcı teslim sırası

```text
Web + API çekirdeği → Landing → Mobile → bütün platformlarda MVP kabul
```

Fazlar takvim sözü değil bağımlılık sırasıdır. Her faz çalışan gerçek servis/veri davranışıyla kapanır. Web mock servis, sahte response veya sabit ürün verisiyle ilerlemez.

Kaynaklar:

- Kapsam: [[10 Ürün/MVP Kapsamı|MVP Kapsamı]].
- Gereksinimler: [[10 Ürün/PRD - Ohhike MVP|PRD - Ohhike MVP]].
- Mimari: [[30 Sistem/Sistem Tasarımı - MVP Mimarisi|Sistem Tasarımı - MVP Mimarisi]].
- Web/API uygulama planı: [[60 Planlar/Plan - Web ve API Paralel Geliştirme|Plan - Web ve API Paralel Geliştirme]].
- Atomik işler: [[60 Planlar/Görevler - Web ve API MVP Backlog|Görevler - Web ve API MVP Backlog]].

## Faz 0 — Web foundation

### Sonuç

Web uygulaması çalışan genel template, tema, route ve UI primitive tabanına sahip olur. Bu fazda ürün verisi gösterilmez.

### Çıkış kapısı

- Header, sidebar, responsive navigation ve sayfa slotları çalışır.
- Light/dark first paint, Manrope ve design token kullanımı doğrulanır.
- Kök lint/typecheck/build gerçek web görevi çalıştırır.
- API yokken yalnız uygulama kabuğu görünür; sahte aktivite/metrik yoktur.

## Faz 1 — API foundation ve ilk gerçek bağlantı

### Sonuç

Express, env, log, hata, SQLite ve migration tabanı çalışır; web gerçek system endpoint'ine bağlanır.

### Çıkış kapısı

- `/health`, `/ready`, `/compatibility` gerçek contract döndürür.
- Geçici/yerel SQLite migration ve ikinci startup başarılıdır.
- Web gerçek API online/offline/uyumluluk state'ini gösterir.
- Web/API birlikte tek geliştirme akışında başlatılabilir.

## Faz 2 — Kimlik

### Sonuç

Kullanıcı web'de güvenli signup/login/session/logout akışını tamamlar.

### Çıkış kapısı

- Better Auth gerçek SQLite üzerinde çalışır.
- Cookie, CORS, origin ve CSRF davranışı production-benzeri topolojide test edilir.
- İki kullanıcı birbirinin korunan kaynağına erişemez.
- Web auth ekranları yalnız gerçek auth servisine bağlıdır.

## Faz 3 — Bugün v1 ve aktivite

### Sonuç

Kullanıcı web'de aktivite ekler, Bugün ekranında görür, düzenler ve siler.

### Çıkış kapısı

- PRD `ACT-01..05` web ve API üzerinde geçer.
- Gerçek kayıt refresh ve API restart sonrası korunur.
- Timezone/DST ve sahiplik negatif testleri geçer.
- Light/dark ve temel erişilebilirlik kabulü tamamlanır.

## Faz 4 — Haftalık plan ve Bugün v2

### Sonuç

Kullanıcı haftayı planlar, maddeyi taşır/tamamlar ve Bugün görünümünde aynı durumu görür.

### Çıkış kapısı

- PRD `PLN-01..04` geçer.
- Week ve Today gerçek API state'i tutarlıdır.
- Pazar/Pazartesi, timezone ve sahiplik testleri geçer.
- Taşıma için drag olmayan klavye/dar ekran alternatifi vardır.

## Faz 5 — Beslenme, ayarlar ve Web/API hardening

### Sonuç

Beslenme ayrı öğün/katalog akışıyla kullanılabilir olur; tema/timezone tercihleri kalıcı olur; Web/API release adayı haline gelir.

### Çıkış kapısı

- PRD `NUT-01..05` gerçek katalog ve servisle geçer; kalori gramajdan backend'de hesaplanır.
- `system/light/dark` tercihi ilk paint ve hesap senkronunda tutarlıdır.
- Security, rate/body limit, migration ve kritik query testleri tamamdır.
- Backup → temiz volume → restore → veri doğrulama geçer.
- Web/API P0 requirement izlenebilirliği tamamdır.

## Faz 6 — Landing

### Sonuç

Çalışan Web/API ürününün gerçek yeteneklerini anlatan ve self-host kurulumuna yönlendiren landing yayınlanabilir olur.

### Çıkış kapısı

- Landing ortak design tokenları kullanır.
- Yalnız çalışan feature'lar ve gerçek ekran görüntüleri anlatılır.
- Self-host/source/dokümantasyon CTA'ları doğrulanmış hedeflere gider.
- SEO, performans ve erişilebilirlik kabulü geçer.

## Faz 7 — Mobile

### Sonuç

Kararlı Web/API contract'larını kullanan React Native uygulaması P0 akışlarını sunar.

### Çıkış kapısı

- Expo/bare kararı ve mobile foundation tamamdır.
- Instance URL, compatibility ve secure session akışı çalışır.
- Bugün, aktivite, plan ve beslenme gerçek API'ye bağlıdır.
- Platform erişilebilirliği ve mobile release smoke'u geçer.

## Faz 8 — MVP kabul

### Teslimatlar

- Bütün P0 gereksinimlerin test/kabul kanıtı.
- Web/mobile light-dark ve erişilebilirlik matrisi.
- Auth/IDOR/CORS/rate limit güvenlik turu.
- Temiz self-host kurulum ve upgrade provası.
- Hedef kullanıcı görev testleri.
- Vault, README, install ve release notu güncelliği.

### Çıkış kapısı

[[10 Ürün/MVP Kapsamı|MVP kabul kapısı]] ve PRD release kapısı tamamen sağlanır. Açık kritik/yüksek güvenlik hatası yoktur.

## Erken doğrulama spike'ları

Yalnız ilgili uygulama sırası geldiğinde:

1. Web first-paint theme ve router/build seçimi.
2. SQLite migration/backup ve container volume.
3. Better Auth web cookie/origin topolojisi.
4. Timezone/DST ile Bugün/hafta sorgusu.
5. Mobile fazında Better Auth + React Native + custom instance URL.
