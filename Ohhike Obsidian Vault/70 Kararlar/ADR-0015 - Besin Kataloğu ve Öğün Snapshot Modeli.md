---
id: adr-0015-besin-katalogu-ogun-snapshot
baslik: ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-12
ozet: Besin kaynağının SQLite FTS kataloğuna alınmasını, öğün kalemlerinin snapshot saklanmasını ve kalorinin backend tarafında hesaplanmasını kaydeder.
---

# ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli

## Durum

Kabul edildi — 2026-08-12

## Bağlam

Ohhike'ın ayrı Beslenme modülü, 5037 satırlık açık besin kaynağında arama yapmalı, kullanıcının seçtiği gramajdan kaloriyi hesaplamalı ve birden fazla yiyeceği adlandırılmış tek öğünde atomik olarak saklamalıdır. Katalog JSON'unu web'e göndermek gereksiz transfer ve istemci tarafı tarama maliyeti yaratır. Katalogdaki bir ad veya kalori değerinin ileride değişmesi geçmiş kullanıcı kayıtlarını sessizce değiştirmemelidir.

## Karar

- `apps/api/catalog/open-food-calories.tr.json` server-only kaynak kataloğudur; web bundle'ına girmez.
- Katalog ilk arama veya öğün yazma isteğinde tek SQLite transaction'ıyla `food_catalog` tablosuna seed edilir. `food_catalog_source_version` metadata değeri kaynak sürümüyle farklıysa aynı kararlı ID'ler üzerinden upsert edilerek ad ve besin değerleri yenilenir; eşit sürüm her istekte yeniden import edilmez.
- Katalogdaki bütün `name` alanları kaynak `english_name` değerlerinden Türkçeleştirilir. Uluslararası özel yemek/marka adları korunabilir; hazırlama biçimleri gibi kullanıcıya anlam taşıyan parçalar Türkçe olmak zorundadır ve otomatik testle denetlenir.
- Türkçe `name` ve kaynak `english_name` alanları SQLite FTS5 `unicode61` indeksiyle aranır. Endpoint en fazla 60 sonuç döndürür; mevcut web 24 kart ister.
- Katalog v1'de JSON satıra sırası `food_catalog.id` değerinin parçasıdır. Kaynak sırası sessizce değiştirilmez; gelecek katalog sürümü ayrı import/mapping migration'ı ister.
- `nutrition_meals` kullanıcı, local date ve serbest öğün adını; `nutrition_meal_items` seçilen yiyecek ve gramajı tutar.
- Öğün kalemi katalog FK'sine ek olarak ad, İngilizce ad, emoji ve `kcal_per_100g` snapshot'ı saklar. Geçmiş kayıt katalog güncellemesinden etkilenmez.
- Kalori `round(kcal_per_100g * grams / 100)` ile yalnız backend'de hesaplanır. İstemcinin gösterdiği ön izleme kaynak gerçeklik değildir.
- Öğün ve bütün kalemleri aynı transaction'da oluşur; kısmi öğün yazılmaz.
- Ayrı Beslenme route'u öğün oluşturma ve tarih aralıklı geçmişin sahibidir. Eski nullable `nutrition_entries` contract'ı geriye uyumluluk ve Today v3 için korunur; yeni web akışı bu tabloya yazmaz.

## Sonuçlar

- 5037 satırlık katalog istemci belleğine ve ağa taşınmadan aranır.
- Kaydedilmiş öğün hesapları deterministik ve denetlenebilir kalır.
- SQLite build'inin FTS5 desteği runtime gereksinimidir; readiness `food_catalog_fts` tablosunu zorunlu sayar.
- İlk katalog isteği seed maliyetini bir kez öder; yeni kaynak sürümü ilk istekte 5037 satırlık upsert maliyetini yeniden öder.
- Hesaplanan kalori bir tıbbi öneri veya kesin beslenme ölçümü değildir; kaynak verinin yaklaşık değeridir.

## Alternatifler

- JSON'u web'e verip istemcide aramak: uygulaması kolay ancak transferi, mobile tekrarını ve arama performansını kötüleştirir.
- Her öğün kaleminde yalnız `food_id` saklamak: katalog düzeltmesi geçmiş kaloriyi sessizce değiştirir.
- Kaloriyi istemciden kabul etmek: web/mobile arasında yuvarlama farkına ve manipüle edilebilir kayda yol açar.
- 5037 kayıt için harici arama servisi kullanmak: self-host operasyon maliyetini gereksiz artırır.

## İlişkili kaynaklar

- [[30 Sistem/Veri Modeli Taslağı|Veri Modeli Taslağı]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
- [[40 Durum/Web App Durumu|Web App Durumu]]
- [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013]]
