---
id: plan-kapali-mobil-urune-gecis
baslik: Plan - Kapalı Mobil Ürüne Geçiş
tip: plan
durum: aktif
alan: genel
guncellenme: 2026-12-31
ozet: Daily klasör düzeninden mağaza yayınına kadar Ohhike geçişinin fazlarını ve çıkış ölçütlerini tanımlar.
---

# Plan - Kapalı Mobil Ürüne Geçiş

## Amaç

Ohhike'ı daily klasör düzeninde, kapalı, mobil öncelikli ve uygulama içi satın almalı bir ürün olarak yayına hazırlamak. Kararlar: [[70 Kararlar/ADR-0018 - Daily Klasör Düzeni|ADR-0018]], [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]].

## Fazlar

### Faz 1 — Klasör düzeni

`src-backend`, `src-mobile`, `src-website` ve `deploy` kökleri; davranış değişmez.

Çıkış: typecheck, lint, test ve build geçer; API, web ve site yerelde açılır.

### Faz 2 — Kapalı ürün modeli

Açık kayıt, `OPERATOR_USER_IDS`, self-host dilinin ürün yüzeylerinden kaldırılması, elle başlatılan CI ve private deploy.

Çıkış: art arda iki kişi kaydolabilir, ilk kaydolan yetki kazanmaz, sitede self-host ve kaynak kod bağlantısı kalmaz.

### Faz 3 — Mobil temel

Daily gibi bare React Native uygulaması: giriş, kayıt, Bugün ve aktivite ekleme. Oturum anahtarı cihazın güvenli deposunda tutulur. `@ohhike/contracts` ve `design-tokens` paylaşılır.

Çıkış: Android cihazda gerçek API ile kayıt → aktivite → yeniden açılışta oturum korunur.

### Faz 4 — Mobil ürün

Haftam, Beslenme, Kayıtlar ve Ayarlar; çevrimdışı durum, bildirim, Türkçe ve İngilizce.

Çıkış: web'deki bütün kritik akışlar mobilde çalışır.

### Faz 5 — Uygulama içi satın alma

Sunucuda satın alma hakkı tablosu ve doğrulanan mağaza bildirimi, uygulamada satın alma ve geri yükleme.

Başlamadan önce ürün sahibinin kararı gerekir: ücretli özellikler, fiyat, abonelik veya tek seferlik ödeme. Apple ve Google geliştirici hesapları ile mağaza ürünleri hazır olmalıdır.

Çıkış: test hesabıyla satın alma, yenileme, iptal ve geri yükleme sunucudaki hakkı doğru değiştirir.

### Faz 6 — Yayın

Hesap silme, parola sıfırlama, e-posta doğrulama, gizlilik ve kullanım metinleri, yedekleme, üretim kurulumu, TestFlight ve Play kapalı testi.

Çıkış: mağaza incelemesine gönderilebilir sürüm.

## Kapsam dışı

- .NET, Angular ve Astro'ya geçiş.
- Web'de ödeme.
- Eski SQLite verisinin aktarımı.
