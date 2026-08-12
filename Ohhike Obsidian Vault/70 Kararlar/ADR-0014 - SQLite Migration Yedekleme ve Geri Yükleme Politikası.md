---
id: adr-0014-sqlite-migration-yedekleme-geri-yukleme
baslik: ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-12
ozet: Production migration sürüm sinyali ile online backup ve temiz hedefe restore politikasını kaydeder.
---

# ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası

## Durum

Kabul edildi — 2026-08-12

## Bağlam

Self-host operatörü upgrade öncesi tutarlı yedek alabilmeli, çalışan şemanın uygulamayla uyumunu readiness üzerinden görebilmeli ve bir yedeği mevcut veritabanını sessizce ezmeden doğrulayabilmelidir. WAL kullanan çalışan SQLite dosyasını sıradan dosya kopyasıyla almak tutarlı snapshot garantisi vermez.

## Karar

- Migration production startup içinde örtük çalışmaz; deploy adımı `pnpm db:migrate` komutunu açıkça çağırır.
- Başarılı migration, `system_metadata.ohhike_schema_version` değerini uygulamanın `LATEST_SCHEMA_VERSION` değeriyle günceller.
- Readiness yalnız gerekli tablolar var ve çalışan şema sürümü beklenen sürümle eşitse `ready` olur. Eski/eksik sürüm `pending`, uygulamadan yeni sürüm `incompatible` olarak raporlanır.
- `pnpm db:backup [hedef]`, `better-sqlite3` online backup API'sini kullanır; `PRAGMA integrity_check` ve şema sürümü doğrulandıktan sonra zaman, dosya ve şema sürümünü içeren metadata sidecar'ı yazar.
- `pnpm db:restore <yedek> <yeni-hedef>`, yalnız integrity kontrolü geçen ve uygulamayla aynı şema sürümündeki yedeği var olmayan temiz bir hedefe kopyalar. Var olan DB'yi veya çalışan DB yolunu yerinde ezmez.
- Restore sırasında API yazmaları durdurulur. Başarılı restore sonrasında hedef `DATABASE_PATH` yapılır, readiness ve örnek kullanıcı akışı kontrol edilir.
- Yedek uygulama verisinin tamamını içerir; dosya izni, şifreleme, uzak kopya ve retention operatör sorumluluğudur.

## Sonuçlar

- Yanlış sıradaki deploy readiness'te görünür ve yeni uygulamanın eski ya da daha yeni şemaya yazması engellenebilir.
- Online backup, WAL açıkken de tutarlı snapshot üretir.
- Restore işlemi geri alınabilir kalır; eski volume sessizce kaybolmaz.
- Şema eşitliği politikası basittir fakat eski yedeği doğrudan yeni uygulamaya restore etmek yerine önce uyumlu sürümle açıp belgeli upgrade gerektirir.

## Alternatifler

- Startup'ta otomatik migration: kurulum kolaylaşır fakat operatörün yedek ve rollout sırasını kontrol etmesini zorlaştırır.
- Çalışan `.sqlite` dosyasını kopyalamak: WAL yan dosyaları nedeniyle tutarsız yedek üretebilir.
- Var olan hedefi otomatik ezmek: kolaydır fakat geri dönüş ve hata kurtarma güvenliğini düşürür.

## İlişkili kaynaklar

- [[30 Sistem/Self-host Operasyon Tasarımı|Self-host Operasyon Tasarımı]]
- [[50 Rehberler/Rehber - SQLite Yedekleme ve Geri Yükleme|Rehber - SQLite Yedekleme ve Geri Yükleme]]
- [[40 Durum/Backend Durumu|Backend Durumu]]

