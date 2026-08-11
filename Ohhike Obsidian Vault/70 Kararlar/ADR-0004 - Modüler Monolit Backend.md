---
id: adr-0004-moduler-monolit
baslik: ADR-0004 - Modüler Monolit Backend
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-11
ozet: MVP backend'inin tek process ve veritabanı içinde açık domain modülleriyle kurulması kararını kaydeder.
---

# ADR-0004 - Modüler Monolit Backend

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Ohhike; identity, activity, nutrition ve planning alanlarına sahiptir. Self-host hedefi kurulumun düşük operasyon maliyetli olmasını gerektirir. Mikroservisler ağ, deployment, gözlemlenebilirlik ve veri tutarlılığı maliyeti ekler; sınırları olmayan tek klasörlü backend ise ürün büyüdükçe domain davranışını karıştırır.

## Karar

MVP backend'i tek Node.js/Express process ve tek SQLite veritabanı kullanan modüler monolit olacaktır. Domain modülleri route, application service ve repository sınırlarıyla ayrılır. Modüller tablo sahipliğini korur; HTTP istemcileri tek `/api/v1` yüzeyi görür.

## Sonuçlar

- Self-host kurulumu tek API container ve volume ile kalır.
- Çoklu domain işlemleri yerel transaction ile atomik yapılabilir.
- Dağıtık sistem hata modları ve servis discovery gerekmez.
- Modül sınırlarının test ve import kurallarıyla korunması gerekir; process ayrımı otomatik koruma sağlamaz.
- API process yatay çoğaltılmaz; SQLite tek-yazar topolojisi kabul edilir.
- Gelecekte ölçülmüş ihtiyaç olursa bir modül sözleşmesi üzerinden ayrılabilir, fakat bu hedef değildir.

## Alternatifler

- Mikroservisler: bağımsız ölçek sağlar, MVP self-host operasyonunu gereksiz büyütür.
- Katmansız Express uygulaması: başlangıcı hızlı görünür, domain ve sahiplik kurallarını route'lara dağıtır.
- Backend-as-a-service: operasyonu başka yere taşır, self-host ve teknoloji yönüyle uyuşmaz.
