---
id: adr-0011-aktivite-zaman-sahiplik
baslik: ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-11
ozet: Aktivite kayıtlarında UTC saklama, kullanıcı timezone'u ile Today hesaplama ve userId tabanlı sahiplik sorgusu kararını kaydeder.
---

# ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Faz 4 ile Ohhike ilk gerçek ürün verisini saklamaya başladı. Aktivite kaydı hem web hem ileride mobile tarafından oluşturulacak; aynı kayıt kullanıcının yerel gününde doğru görünmeli, self-host SQLite içinde bozulmaya dirençli kalmalı ve başka kullanıcı tarafından okunamamalıdır.

## Karar

- Aktivite `started_at`, `created_at` ve `updated_at` alanları SQLite'ta UTC instant olarak `timestamp_ms` saklanır.
- API request/response contract'ı ISO datetime taşır; istemci formundaki yerel tarih-saat server'a UTC ISO olarak gider.
- `GET /api/v1/today?date=YYYY-MM-DD`, aralık bilgisini istemciden almaz. Kullanıcının `user_preferences.timezone` değeriyle yerel günün UTC başlangıç/bitişini hesaplar.
- `activities` tablosu `user_id` FK taşır; repository'deki bütün nesne sorguları `userId` parametresiyle çalışır.
- `duration_seconds` pozitif ve en fazla 24 saat; `distance_meters` opsiyonel fakat verildiyse pozitif ve üst limitlidir.
- `kind=custom` ise `custom_kind` zorunlu; diğer türlerde `custom_kind` null'dır. Bu kural hem contract hem DB check constraint ile korunur.
- Delete hard delete'tir ve web tarafında açık onay ister. Soft delete MVP için zorunlu değildir.

## Sonuçlar

- Bugün görünümü DST geçişlerinde kullanıcının yerel gününü hedefler; edge-case davranışı gerçek SQLite integration testiyle korunur.
- Mobile geldiğinde aynı activity contract'ını kullanabilir; timezone kaynağı yine kullanıcı tercihi olur.
- DB constraint'leri uygulama hatasında bile temel veri bütünlüğünü korur.
- İleriye dönük raporlama ve uzun geçmiş için tarih aralığı listeleri cursor/pagination hardening'e ihtiyaç duyabilir.

## Alternatifler

- Local date'i aktivite satırında ayrıca saklamak: gün sorgusunu basitleştirir, fakat timezone değişiminde eski kayıtların anlamını tartışmalı yapar.
- Today aralığını istemcinin `from/to` göndermesiyle hesaplamak: web'i basitleştirir, ancak mobile/web arasında timezone davranışını dağıtır ve kötü niyetli aralıkları arttırır.
- Soft delete: geri alma için iyi olur; MVP'de veri modeli ve liste filtrelerini büyüttüğü için ertelendi.

## İlişkili kaynaklar

- [[30 Sistem/Veri Modeli Taslağı|Veri Modeli Taslağı]]
- [[30 Sistem/API Tasarım Sözleşmesi|API Tasarım Sözleşmesi]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
- [[40 Durum/Web App Durumu|Web App Durumu]]
