---
id: plan-mvp-yol-haritasi
baslik: Plan - MVP Yol Haritası
tip: plan
durum: planlandi
alan: genel
guncellenme: 2026-08-11
ozet: Ohhike MVP'yi bağımlılıkları, teslimatları ve çıkış kapıları tanımlı dikey fazlara böler.
---

# Plan - MVP Yol Haritası

## Planlama ilkesi

Fazlar takvim sözü değil bağımlılık sırasıdır. Her faz kullanıcıya veya operatöre çalışan bir sonuç verir; yalnız altyapı katmanları aylarca ayrı geliştirilmez.

Kaynak kapsam: [[10 Ürün/MVP Kapsamı|MVP Kapsamı]]. Ana gereksinimler: [[10 Ürün/PRD - Ohhike MVP|PRD - Ohhike MVP]]. Teknik yön: [[30 Sistem/Sistem Tasarımı - MVP Mimarisi|Sistem Tasarımı - MVP Mimarisi]].

## Faz 0 — Çalışan temel

### Sonuç

Dört uygulama yerel geliştirmede başlar, ortak kalite kapıları çalışır ve web/mobile API health durumunu gösterebilir.

### Teslimatlar

- Landing ve web framework/router kararı + bootstrap.
- Expo/bare kararı + mobile bootstrap.
- Express `/health` ve `/ready`.
- Env schema, hata middleware, request ID ve güvenli log temeli.
- SQLite driver/query/migration kararı + boş ilk migration.
- `contracts` health sözleşmesi.
- Light/dark token adaptörü, Manrope asset doğrulaması ve ilk primitive'ler.
- CI için lint, typecheck, unit/integration komutları.

### Çıkış kapısı

- Kök `dev/build/lint/typecheck/test` gerçek görev çalıştırır.
- Web ve mobile seçilen instance'ın uyumlu health yanıtını gösterir.
- Temiz DB migration'ı ve yeniden startup başarılıdır.

Detay: [[60 Planlar/Plan - Temel Uygulama Kurulumu|Plan - Temel Uygulama Kurulumu]].

## Faz 1 — Instance bağlantısı ve kimlik

### Sonuç

Kullanıcı web ve mobile'da aynı instance hesabıyla güvenli oturum açar.

### Teslimatlar

- Better Auth schema/adaptör.
- Signup politikası kararı.
- Web cookie/origin akışı.
- Mobile instance URL + compatibility + session spike ve uygulama.
- `me/preferences` için timezone ve tema.
- Auth ekranları ve erişilebilir hata durumları.
- Kullanıcı sahipliği test fixture'ı.

### Çıkış kapısı

- İki kullanıcı birbirinin kaynaklarına erişemez.
- Mobile yanlış URL/TLS/sürüm durumlarını ayırt eder.
- Restart sonrası geçerli session politikaya uygun davranır.
- Secret, token ve parola loglarda görünmez.

## Faz 2 — Bugün ve aktivite dikey dilimi

### Sonuç

Kullanıcı aktivite ekler, Bugün ekranında görür, düzeltir ve siler.

### Teslimatlar

- Activity migration/repository/service/routes/contracts.
- Yürüyüş, koşu ve custom tür validation.
- Bugün query modelinin ilk hali.
- Web app shell, sidebar ve hızlı ekle.
- Mobile bottom navigation ve activity sheet/screen.
- Loading, empty, error, optimistic/refresh davranışı.
- Panda empty/success kullanımı.

### Çıkış kapısı

- PRD `ACT-01..05` iki istemcide kabul edilir.
- Timezone/DST testleri seçili senaryolarda geçer.
- Aktivite kayıt medyanı kullanılabilirlik provasında 30 saniyenin altındadır.

## Faz 3 — Beslenme ve birleşik günlük görünüm

### Sonuç

Kullanıcı basit beslenme kaydı ekler ve günün plan/aktivite/beslenme durumunu birlikte görür.

### Teslimatlar

- Nutrition schema/CRUD/contracts.
- Kalori opsiyonel + not davranışı.
- Bugün API'sinde birleşik view.
- Gün özeti ve eksik veri sunumu.
- Tıbbi iddia içermeyen metin kabulü.

### Çıkış kapısı

- PRD `NUT-01..03` geçer.
- Eksik kalori `0` gibi sunulmaz.
- Kayıt sahibi olmayan erişim negatif testleri geçer.

## Faz 4 — Haftalık plan döngüsü

### Sonuç

Kullanıcı haftayı planlar; bugünün plan maddesini tamamlar ve hafta görünümünde sonucu görür.

### Teslimatlar

- Weekly plan + plan item migration ve service.
- Week query, CRUD, taşıma ve tamamlama.
- Desktop week grid/side context.
- Mobile gün seçici + günlük liste.
- Bugün ekranıyla state tutarlılığı.
- Basit haftalık metrikler P1 kapasitesine göre.

### Çıkış kapısı

- PRD `PLN-01..04` geçer.
- Günler arası taşıma klavye/alternatif kontrolle kullanılabilir.
- Pazartesi başlangıcı ve timezone sınırı test edilir.

## Faz 5 — Self-host release adayı

### Sonuç

Instance sahibi belgelenmiş yolla kurar, yedekler, geri yükler ve yükseltir.

### Teslimatlar

- Sürümlenmiş OCI image ve Compose örneği.
- Kalıcı `/data` volume, env example ve startup validation.
- Reverse proxy/TLS rehberi.
- Backup ve restore komutları.
- Migration/upgrade release sözleşmesi.
- Landing üzerinde doğrulanmış self-host CTA ve doküman yolu.
- Export P1 kapasitesine göre.

### Çıkış kapısı

- Temiz Linux ortamında kurulum smoke.
- Restart persistence ve readiness.
- Backup → temiz volume → restore → veri doğrulama.
- amd64/arm64 image hedefi build doğrulaması.

## Faz 6 — MVP kabul ve hardening

### Teslimatlar

- P0 gereksinim izlenebilirlik turu.
- Light/dark, responsive ve erişilebilirlik matrisi.
- Auth/IDOR/CORS/rate limit güvenlik turu.
- Kritik API performans ölçümü.
- Beş hedef kullanıcıyla görev testi.
- Hata/boş durum ve içerik dili turu.
- Vault, README, install ve release notu güncelliği.

### Çıkış kapısı

[[10 Ürün/MVP Kapsamı|MVP kabul kapısı]] ve PRD release kapısı tamamen sağlanır. Açık kritik/yüksek güvenlik hatası kalmaz.

## Paralel çalışabilecek işler

- Landing, gerçek ürün mesajı hazırken Faz 1–4 ile paralel ilerleyebilir; sahte ekran/özellik vaat etmez.
- Design primitive'leri Faz 0'da başlayıp ilk gerçek ekranlarla olgunlaşır; bütün component kütüphanesi önceden yapılmaz.
- Self-host build prototipi Faz 0–1'de erken denenebilir; hardening Faz 5'tedir.

## Erken doğrulama spike'ları

En riskli konular önce kısa spike ile kanıtlanır:

1. Better Auth + React Native + custom instance URL.
2. SQLite migration/backup ve container volume.
3. Web first-paint theme flicker.
4. Manrope Türkçe ve platform render tutarlılığı.
5. Timezone/DST ile Bugün/hafta sorgusu.
