---
id: adr-0013-beslenme-eksik-veri-today-bilesim
baslik: ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-11
ozet: Beslenme kaydında local date, nullable kalori, dürüst toplam ve Today v3 domain bileşim kararını kaydeder.
---

# ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Faz 6 ile kullanıcı bir güne yalnız not, yalnız kalori veya ikisini birlikte kaydedebilir. Kalorisi girilmemiş kaydı `0 kcal` kabul etmek kullanıcı verisini yanlış yorumlar. Activity, planning ve nutrition aynı Bugün response'unda birleşirken domain route'larının birbirinin tablosuna erişmemesi de gerekir.

## Karar

- `nutrition_entries.local_date`, kullanıcının niyet ettiği `YYYY-MM-DD` yerel günü saklar; timezone değişikliği kaydı başka güne taşımaz.
- `calories` nullable, verildiğinde `0..100000` aralığında tam sayıdır. Bilinmeyen kalori `NULL`, bilinçli sıfır değeri `0` olarak ayrı anlam taşır.
- Normalize edilmiş `note` veya `calories` alanından en az biri zorunludur. Kural contract, service birleştirme ve SQLite CHECK constraint'iyle korunur.
- Gün özeti yalnız bilinen kalorileri `knownCaloriesTotal` alanında toplar. Hiç bilinen değer yoksa toplam `null`; eksik kayıt varsa `hasIncompleteCalories` ve sayaçlar bunu açıkça belirtir.
- Beslenme repository'sindeki bütün nesne sorguları `userId` koşuluyla çalışır; başka kullanıcının ID'si `404 NUTRITION_ENTRY_NOT_FOUND` olarak izole edilir.
- `/api/v1/today` ayrı application-level Today router'ında activity, planning ve nutrition servislerini birleştirir. Domain router'ları Today endpoint'i tanımlamaz ve birbirinin tablosunu sorgulamaz.

## Sonuçlar

- Web ve ileride mobile, eksik kalori bilgisini sıfır gibi göstermeden aynı contract'ı tüketebilir.
- Boş activity, planning veya nutrition domain'i Today v3 response'unu bozmaz.
- Today bileşimi için ek tablo veya denormalize cache oluşmaz; ölçüm gerektirirse daha sonra ele alınır.
- Kalori hesabı yalnızca kullanıcı girdisinin toplamıdır; tıbbi hedef, tahmin veya öneri üretmez.

## Alternatifler

- Eksik kaloriyi `0` saymak: basit toplam üretir fakat bilinmeyen veriyi yanlış temsil eder.
- Kaloriyi zorunlu yapmak: hızlı not alma ve PRD `NUT-01` davranışını bozar.
- Today endpoint'ini son mount edilen domain router'da tutmak: çalışır ancak route sahipliğini ve domain bağımlılıklarını belirsizleştirir.

## İlişkili kaynaklar

- [[10 Ürün/PRD - Ohhike MVP|PRD - Ohhike MVP]]
- [[30 Sistem/API Tasarım Sözleşmesi|API Tasarım Sözleşmesi]]
- [[30 Sistem/Veri Modeli Taslağı|Veri Modeli Taslağı]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
- [[40 Durum/Web App Durumu|Web App Durumu]]
