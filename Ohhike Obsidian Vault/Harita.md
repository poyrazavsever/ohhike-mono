---
id: vault-harita
baslik: Ohhike Vault Haritası
tip: baslangic
durum: aktif
alan: genel
guncellenme: 2026-12-31
ozet: Vault içindeki güncel notları rollerine göre gösteren otomatik indeks.
otomatik: true
---

# Ohhike Vault Haritası

> [!warning] Otomatik üretilir
> Bu dosyayı elle düzenlemeyin. `pnpm vault:index` komutunu çalıştırın.

## Nasıl kullanılır?

```text
İş / soru
  → Harita ile doğru notu bul
  → ilgili Durum / Rehber / ADR notunu oku
  → koda bak ve değişikliği yap
  → yapısal değişikliği aynı turda Vault'a işle
  → pnpm vault:check
```

## Canlı durum

Şu an ne durumda ve sıradaki iş ne?

- [[40 Durum/Backend Durumu|Backend Durumu]] — Çalışan Express/SQLite MVP API, preference ve release operasyon hardening durumunu tutar.
- [[40 Durum/Dokümantasyon Durumu|Dokümantasyon Durumu]] — Ürün, sistem ve design system belgelerinin güncel kapsamını ve uygulamayla senkronizasyon sorumluluğunu tutar.
- [[40 Durum/Genel Durum|Genel Durum]] — Ohhike reposunun bütün ayakları için en üst düzey canlı resmi ve sıradaki kapıyı verir.
- [[40 Durum/Landing Durumu|Landing Durumu]] — Landing uygulamasının canlı teknik durumunu ve sıradaki işlerini tutar.
- [[40 Durum/Mobile Durumu|Mobile Durumu]] — React Native mobil uygulamasının canlı teknik durumunu ve sıradaki işlerini tutar.
- [[40 Durum/Web App Durumu|Web App Durumu]] — Gerçek servisli MVP web çekirdeği, hesap tercihleri, bağlantı state'leri ve release hardening durumunu tutar.

## Sistem

Kod tabanı, sınırlar ve bağlam yönetimi.

- [[30 Sistem/API Tasarım Sözleşmesi|API Tasarım Sözleşmesi]] — Web ve mobile istemcilerinin kullanacağı HTTP API'nin kaynak, hata, tarih, sayfalama ve uyumluluk kurallarını tanımlar.
- [[30 Sistem/Context Yönetimi|Context Yönetimi]] — İnsanların ve ajanların yalnızca gerekli proje bağlamını güvenilir biçimde yüklemesini sağlar.
- [[30 Sistem/Güvenlik ve Gizlilik Modeli|Güvenlik ve Gizlilik Modeli]] — MVP için korunacak varlıkları, güven sınırlarını, temel tehditleri ve zorunlu kontrolleri tanımlar.
- [[30 Sistem/P0 İzlenebilirlik Matrisi|P0 İzlenebilirlik Matrisi]] — Web ve API MVP P0 gereksinimlerini çalışan kod, otomatik test ve açık manuel kabul kanıtlarına bağlar.
- [[30 Sistem/Repo Yapısı|Repo Yapısı]] — Monorepo dizinlerinin sahipliğini ve bağımlılık yönlerini tanımlar.
- [[30 Sistem/Self-host Operasyon Tasarımı|Self-host Operasyon Tasarımı]] — Ohhike instance yapılandırma, health, migration, çalışan yedekleme ve geri yükleme sözleşmesini tutar.
- [[30 Sistem/Sistem Genel Bakış|Sistem Genel Bakış]] — Dört uygulamanın, API modüllerinin ve ortak paketlerin üst düzey sorumluluk sınırlarını gösterir.
- [[30 Sistem/Sistem Tasarımı - MVP Mimarisi|Sistem Tasarımı - MVP Mimarisi]] — Ohhike MVP'nin container, modül, veri, istek ve dağıtım mimarisini ayrıntılı biçimde tanımlar.
- [[30 Sistem/Veri Modeli Taslağı|Veri Modeli Taslağı]] — MVP tablolarını, ilişkileri, constraint ve index ihtiyaçlarını migration öncesi tasarlar.

## Ürün

Kullanıcı, kapsam ve ürün dili.

- [[10 Ürün/Alan Sözlüğü|Alan Sözlüğü]] — Ürün ve kod boyunca aynı anlamda kullanılacak temel alan terimlerini toplar.
- [[10 Ürün/Başarı Metrikleri|Başarı Metrikleri]] — MVP değerini gizlilik ve self-host ilkeleriyle uyumlu ölçmek için sinyal ve hesaplamaları tanımlar.
- [[10 Ürün/Kullanıcı Akışları|Kullanıcı Akışları]] — MVP'nin kritik başlangıç, kayıt, planlama ve geri dönüş akışlarını adım ve hata dallarıyla tanımlar.
- [[10 Ürün/MVP Kapsamı|MVP Kapsamı]] — İlk sürümün özellik, öncelik, kabul ölçütü ve kapsam dışı sınırlarını tanımlar.
- [[10 Ürün/PRD - Ohhike MVP|PRD - Ohhike MVP]] — Ohhike MVP'nin problemi, kullanıcıları, gereksinimleri, kabul ölçütleri ve başarı sinyalleri için ana ürün belgesidir.
- [[10 Ürün/Ürün Vizyonu|Ürün Vizyonu]] — Ohhike'ın hedef kitlesini, problemini ve temel değer önermesini açıklar.

## Tasarım

Görsel sistem, prensipler ve varlıklar.

- [[20 Tasarım/Bileşen Sistemi|Bileşen Sistemi]] — MVP UI bileşenlerinin varyantlarını, durumlarını, anatomisini ve shadow kullanmayan yüzey davranışını tanımlar.
- [[20 Tasarım/Design System - Genel Bakış|Design System - Genel Bakış]] — Ohhike görsel yönünü, kaynak tokenları, platform paylaşımını ve tasarım karar sırasını bir araya getirir.
- [[20 Tasarım/Görsel Varlık Envanteri|Görsel Varlık Envanteri]] — assets altındaki logo, panda maskot ve arka plan kaynaklarının envanterini tutar.
- [[20 Tasarım/Hareket ve İçerik Dili|Hareket ve İçerik Dili]] — Ohhike motion tokenlarını, panda geri bildirimini ve yargılamayan mikro metin kurallarını tanımlar.
- [[20 Tasarım/Renk Sistemi|Renk Sistemi]] — Ohhike light/dark semantik renk tokenlarını, kullanım kurallarını ve grafik yardımcı paletini tanımlar.
- [[20 Tasarım/Tasarım Prensipleri|Tasarım Prensipleri]] — Ohhike deneyiminin ürün, görsel, etkileşim ve erişilebilirlik ilkelerini tanımlar.
- [[20 Tasarım/Tema ve Erişilebilirlik|Tema ve Erişilebilirlik]] — Light, dark ve system tema davranışıyla erişilebilirlik test ve uygulama sözleşmesini tanımlar.
- [[20 Tasarım/Tipografi|Tipografi]] — Ohhike font ailesini, yazı ölçeğini, semantik metin stillerini ve sayı kullanımını tanımlar.
- [[20 Tasarım/Yerleşim ve Responsive Sistem|Yerleşim ve Responsive Sistem]] — Ohhike spacing, grid, container, navigasyon ve mobile/desktop adaptasyon kurallarını tanımlar.

## Kararlar

Mimari karar kayıtları ve gerekçeleri.

- [[70 Kararlar/ADR-0001 - Monorepo ve Paket Yöneticisi|ADR-0001 - Monorepo ve Paket Yöneticisi]] — Dört uygulama ve ortak paketlerin pnpm workspace ile tek repoda tutulması kararını kaydeder.
- [[70 Kararlar/ADR-0002 - Başlangıç Teknoloji Yığını|ADR-0002 - Başlangıç Teknoloji Yığını]] — React, React Native, Express, Better Auth ve SQLite yönündeki başlangıç teknoloji sınırlarını kaydeder.
- [[70 Kararlar/ADR-0003 - Self-host Önceliği|ADR-0003 - Self-host Önceliği]] — Self-host edilebilirliğin sonradan eklenecek bir özellik değil temel ürün kısıtı olduğunu kaydeder.
- [[70 Kararlar/ADR-0004 - Modüler Monolit Backend|ADR-0004 - Modüler Monolit Backend]] — MVP backend'inin tek process ve veritabanı içinde açık domain modülleriyle kurulması kararını kaydeder.
- [[70 Kararlar/ADR-0005 - Semantik Tema ve Token Stratejisi|ADR-0005 - Semantik Tema ve Token Stratejisi]] — Light/dark temaların semantik tokenlarla web ve mobile arasında paylaşılması kararını kaydeder.
- [[70 Kararlar/ADR-0006 - Web Runtime ve İstemci Mimarisi|ADR-0006 - Web Runtime ve İstemci Mimarisi]] — Web uygulamasının Vite, React Router, TanStack Query, React Hook Form ve Zod temelli istemci mimarisini kaydeder.
- [[70 Kararlar/ADR-0007 - SQLite Erişim ve Migration Katmanı|ADR-0007 - SQLite Erişim ve Migration Katmanı]] — better-sqlite3 üzerinde Drizzle ORM ve Drizzle Kit kullanılması kararını ve gerçek spike sonucunu kaydeder.
- [[70 Kararlar/ADR-0008 - Contract ve Kalite Kapıları|ADR-0008 - Contract ve Kalite Kapıları]] — Runtime API contract kaynağını, TypeScript sınırlarını ve gerçek servisli test piramidini kaydeder.
- [[70 Kararlar/ADR-0009 - API Runtime ve Process Sınırı|ADR-0009 - API Runtime ve Process Sınırı]] — Express API'nin ESM TypeScript runtime, app factory, process entry ve Better Auth route sırası kararını kaydeder.
- [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010 - Better Auth Oturum ve Cookie Topolojisi]] — Better Auth şemasını, Express route sırasını, same-origin cookie politikasını ve uygulama sahiplik bağlamını kaydeder.
- [[70 Kararlar/ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği|ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği]] — Aktivite kayıtlarında UTC saklama, kullanıcı timezone'u ile Today hesaplama ve userId tabanlı sahiplik sorgusu kararını kaydeder.
- [[70 Kararlar/ADR-0012 - Haftalık Plan Local Date Semantiği|ADR-0012 - Haftalık Plan Local Date Semantiği]] — Haftalık planlarda Pazartesi weekStart, localDate günleri, completion UTC ve userId sahiplik kararını kaydeder.
- [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği]] — Beslenme kaydında local date, nullable kalori, dürüst toplam ve Today v3 domain bileşim kararını kaydeder.
- [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası]] — Production migration sürüm sinyali ile online backup ve temiz hedefe restore politikasını kaydeder.
- [[70 Kararlar/ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli|ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli]] — Besin kaynağının SQLite FTS kataloğuna alınmasını, öğün kalemlerinin snapshot saklanmasını ve kalorinin backend tarafında hesaplanmasını kaydeder.
- [[70 Kararlar/ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi|ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi]] — Ohhike self-host sürümünün üç OCI image, tek SQLite volume ve açık migration sıralı Docker Compose topolojisini kaydeder.
- [[70 Kararlar/ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği|ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği]] — Public kaydı ilk hesapla sınırlar ve sonraki kullanıcıları yalnızca instance sahibinin oluşturmasını kararlaştırır.
- [[70 Kararlar/ADR-0018 - Daily Klasör Düzeni|ADR-0018 - Daily Klasör Düzeni]] — Repoyu daily gibi src-* köklerine ayırır; Express, SQLite ve React kodunu yeniden yazmadan taşır.
- [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019 - Kapalı ve Mobil Öncelikli Ürün]] — Ohhike'ı bizim barındırdığımız, mobil öncelikli ve yalnız uygulama içi satın almayla ödeme alan kapalı ürüne çevirir.

## Rehberler

Tekrarlanabilir uygulama adımları.

- [[50 Rehberler/Rehber - ADR Yazma|Rehber - ADR Yazma]] — Kalıcı mimari kararların ne zaman ve hangi yapıyla kaydedileceğini anlatır.
- [[50 Rehberler/Rehber - Self-host Yayını|Rehber - Self-host Yayını]] — Ohhike Docker Compose instance'ını kurma, doğrulama, yükseltme ve durdurma yolunu gösterir.
- [[50 Rehberler/Rehber - SQLite Yedekleme ve Geri Yükleme|Rehber - SQLite Yedekleme ve Geri Yükleme]] — Ohhike SQLite migration, tutarlı backup, temiz hedefe restore ve doğrulama komutlarını açıklar.
- [[50 Rehberler/Rehber - Vault Kullanımı|Rehber - Vault Kullanımı]] — Bir iş sırasında doğru notları bulma, güncelleme ve doğrulama adımlarını açıklar.
- [[50 Rehberler/Rehber - Workspace Ekleme|Rehber - Workspace Ekleme]] — Monorepoya yeni uygulama veya ortak paket eklerken korunacak sınırları ve kontrolleri listeler.

## Planlar

Henüz tamamlanmamış işlerin tasarımı.

- [[60 Planlar/Görevler - Web ve API MVP Backlog|Görevler - Web ve API MVP Backlog]] — Web ve API geliştirmesini küçük, bağımlılığı ve kabulü açık görevler halinde sıralar.
- [[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]] — Daily klasör düzeninden mağaza yayınına kadar Ohhike geçişinin fazlarını ve çıkış ölçütlerini tanımlar.
- [[60 Planlar/Plan - Landing Page Geliştirme|Plan - Landing Page Geliştirme]] — Ohhike landing sayfasının anlatı mimarisini, gerçek ürün görsellerini ve yayın kalitesini dört uygulanabilir faza böler.
- [[60 Planlar/Plan - MVP Yol Haritası|Plan - MVP Yol Haritası]] — Ohhike MVP'yi Web ve API'den başlayıp Landing ve Mobile ile devam eden bağımlılık sıralı fazlara böler.
- [[60 Planlar/Plan - Web ve API Paralel Geliştirme|Plan - Web ve API Paralel Geliştirme]] — Web shell ile başlayan, API foundation ile devam eden ve feature dilimlerini iki hat üzerinde paralel yürüten uygulama planıdır.

## Başlangıç

Vault kullanım ve yönlendirme notları.

- [[00 Başlangıç/Vault Sözleşmesi|Vault Sözleşmesi]] — Ohhike Vault içindeki not rollerini ve bilgi güncelleme kurallarını tanımlar.

## Arşiv

Güncel olmayan geçmiş kayıtlar.

- [[90 Arşiv/Plan - Temel Uygulama Kurulumu|Plan - Temel Uygulama Kurulumu]] — Dört uygulamayı birlikte başlatan eski genel kurulum planıdır ve Web/API sıralı planıyla değiştirilmiştir.

## Şablonlar

Yeni not oluştururken kullanılacak kalıplar.

- [[99 Şablonlar/Şablon - ADR|Şablon - ADR]] — Yeni mimari karar kayıtları için kopyalanabilir yapı sunar.
- [[99 Şablonlar/Şablon - Durum|Şablon - Durum]] — Yeni canlı alan durumu notları için kopyalanabilir yapı sunar.
- [[99 Şablonlar/Şablon - Plan|Şablon - Plan]] — Henüz tamamlanmamış işleri tasarlayan plan notları için kopyalanabilir yapı sunar.
- [[99 Şablonlar/Şablon - Rehber|Şablon - Rehber]] — Tekrarlanabilir uygulama rehberleri için kopyalanabilir yapı sunar.

## Not rolleri

| Tip | Sorduğu soru |
| --- | --- |
| Durum | Şu an ne durumda? |
| ADR | Neden böyle yaptık? |
| Rehber | Bunu güvenli ve tekrarlanabilir biçimde nasıl yaparım? |
| Plan | Sırada ne var, henüz ne kesin değil? |
| Arşiv | Geçmişte ne olmuştu? |
