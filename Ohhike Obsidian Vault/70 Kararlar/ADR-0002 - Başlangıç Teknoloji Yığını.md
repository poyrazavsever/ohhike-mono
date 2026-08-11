---
id: adr-0002-teknoloji-yigini
baslik: ADR-0002 - Başlangıç Teknoloji Yığını
tip: karar
durum: aktif
alan: sistem
guncellenme: 2026-08-11
ozet: React, React Native, Express, Better Auth ve SQLite yönündeki başlangıç teknoloji sınırlarını kaydeder.
---

# ADR-0002 - Başlangıç Teknoloji Yığını

## Durum

Kabul edildi — 2026-08-11

## Bağlam

MVP'nin web, mobile ve self-host sunucu yüzeyleri hızlı geliştirilirken tek dil ve paylaşılabilir sözleşmeler korunmalıdır. Sunucu kurulumu düşük kaynak tüketmeli ve dış veritabanı zorunluluğu getirmemelidir.

## Karar

- Landing ve web istemcileri React kullanır.
- Mobil istemci React Native kullanır.
- HTTP backend Express.js üzerinde çalışır.
- Kimlik ve oturum altyapısı Better Auth ile kurulur.
- İlk kalıcı veri deposu SQLite'tır; Node erişiminde `better-sqlite3` yönü tercih edilir.
- Uygulamalar ve ortak paketler TypeScript kullanacaktır.

Framework, router, migration/query aracı ve deployment paketi bu ADR'nin kapsamı değildir; uygulama bootstrap sırasında ayrıca kararlaştırılır.

## Sonuçlar

- İstemci ve sunucuda TypeScript bilgisi paylaşılır.
- Tek dosyalı SQLite self-host kurulumunu basitleştirir.
- SQLite yazma eşzamanlılığı ve tek-instance sınırları kabul edilir; ölçek ihtiyacı doğarsa ölçümle yeniden değerlendirilir.
- Better Auth ve mobile istemci arasında session taşıma yaklaşımı uygulama öncesi doğrulanmalıdır.

## Alternatifler

- PostgreSQL: daha yüksek eşzamanlılık sağlar, ancak ilk self-host kurulumuna ayrı servis ekler.
- NestJS: daha fazla yerleşik yapı sağlar, fakat küçük MVP için Express'e göre daha ağır başlangıç seçeneğidir.
