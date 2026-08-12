---
id: adr-0007-sqlite-drizzle
baslik: ADR-0007 - SQLite Erişim ve Migration Katmanı
tip: karar
durum: aktif
alan: backend
guncellenme: 2026-08-11
ozet: better-sqlite3 üzerinde Drizzle ORM ve Drizzle Kit kullanılması kararını ve gerçek spike sonucunu kaydeder.
---

# ADR-0007 - SQLite Erişim ve Migration Katmanı

## Durum

Kabul edildi — 2026-08-11

## Bağlam

API tek instance self-host senaryosunda SQLite kullanacaktır. Ham SQL en küçük bağımlılık yüzeyine sahip olsa da migration geçmişi, typed query ve Better Auth tablolarıyla aynı bağlantı politikasını tutarlı yönetmek gerekir. Seçim yalnız dokümana dayanmamalı; native driver, migration ve CRUD akışı gerçek bir geçici veritabanında kanıtlanmalıdır.

## Karar

- SQLite driver `better-sqlite3` olacaktır.
- Uygulama şemaları ve typed query'ler Drizzle ORM ile; SQL migration üretimi/çalıştırılması Drizzle Kit ve uygulama migration runner'ı ile yönetilecektir.
- Migration dosyaları repoda versiyonlanır. API startup'ı üretimde kendiliğinden destructive migration yapmaz; kesin operasyon komutu Faz 2 ve Faz 7'de sahiplenilir.
- Testler mock adapter kullanmaz. Her integration test grubu gerçek geçici SQLite dosyası veya izole in-memory bağlantı üzerinde gerçek migration çalıştırır.
- Better Auth, aynı SQLite sürücüsü üzerinde Drizzle adapter ile planlanır. Cookie/origin davranışı adapter seçiminden ayrı, production-benzeri HTTP integration testleriyle doğrulanır.
- Bağlantı açılışında `foreign_keys`, aday WAL ve busy timeout politikası Faz 2'de gerçek dosya DB testleriyle kesinleştirilecektir.

## Spike kanıtı

2026-08-11 tarihinde repo bağımlılıklarıyla geçici SQLite üzerinde tablo migration'ı, insert, typed select ve update/delete CRUD akışı çalıştırıldı. Native `better-sqlite3` paketi pnpm build allowlist'inde yalnız gereken `esbuild` ile birlikte açıkça onaylandı. Geçici spike dosyası ve DB çıktısı repoda tutulmadı.

## Sonuçlar

- Şema ve query tipleri API TypeScript modeliyle birlikte evrilir.
- Migration SQL'i incelemeye ve self-host upgrade politikasına açıktır.
- Native modül nedeniyle hedef Node/işletim sistemi için kurulum doğrulaması gerekir.
- ORM kullanımı domain service ve repository sınırını ortadan kaldırmaz; route içinde doğrudan query yazılmaz.

## Alternatifler

- Ham `better-sqlite3` + elle migration: bağımlılık az, tip ve migration disiplini daha fazla özel kod ister.
- Kysely: güçlü query builder'dır; migration ve Better Auth adapter hizası için ek karar gerektirir.
- Prisma: olgun araçlara sahiptir, fakat SQLite self-host MVP için daha ağır generate/runtime zinciri getirir.

## İlişkili kaynaklar

- [[30 Sistem/Veri Modeli Taslağı|Veri Modeli Taslağı]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
- [[70 Kararlar/ADR-0004 - Modüler Monolit Backend|ADR-0004]]
