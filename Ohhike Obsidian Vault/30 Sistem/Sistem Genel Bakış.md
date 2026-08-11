---
id: sistem-genel-bakis
baslik: Sistem Genel Bakış
tip: sistem
durum: planlandi
alan: sistem
guncellenme: 2026-08-11
ozet: Dört uygulamanın, API modüllerinin ve ortak paketlerin üst düzey sorumluluk sınırlarını gösterir.
---

# Sistem Genel Bakış

Bu not hızlı yönlendirme içindir. Ana teknik tasarım [[30 Sistem/Sistem Tasarımı - MVP Mimarisi|Sistem Tasarımı - MVP Mimarisi]] notundadır.

```mermaid
flowchart LR
  Visitor[Ziyaretçi] --> Landing[Landing / React]
  User[Kullanıcı] --> Web[Web App / React]
  User --> Mobile[Mobile / React Native]
  Web --> API[Express API]
  Mobile --> API
  API --> Auth[Better Auth]
  API --> Domain[Ohhike domain modülleri]
  Auth --> DB[(SQLite)]
  Domain --> DB
  Operator[Instance sahibi] --> Deploy[Container + volume + env]
  Deploy --> API
```

## Çalışma zamanı sınırları

| Yüzey | Ana sorumluluk | Yapmaması gereken |
| --- | --- | --- |
| Landing | Ürünü, self-host değerini ve gerçek kurulum yolunu anlatmak. | Kullanıcı sağlık verisine erişmek veya ürün API'sine bağımlı olmak. |
| Web | Geniş ekran ürün deneyimi, auth ve günlük/haftalık akışlar. | Domain yetkisini yalnızca istemcide uygulamak. |
| Mobile | Hızlı günlük kullanım ve yapılandırılabilir instance bağlantısı. | Sabit SaaS URL'sine bağlanmak veya DB davranışını kopyalamak. |
| API | Auth, yetki, doğrulama, domain işlemleri ve veri bütünlüğü. | UI sunum kararlarını veya istemciye özel state'i sahiplenmek. |
| SQLite | Tek instance kalıcı verisi. | İstemciler tarafından doğrudan açılmak. |

## API iç modülleri

- `identity`: Better Auth adaptasyonu ve kullanıcı context'i.
- `activities`: yürüyüş, koşu ve serbest spor kayıtları.
- `nutrition`: öğün/günlük beslenme notları.
- `planning`: haftalık plan ve plan maddeleri.
- `preferences`: saat dilimi, tema ve ölçü tercihi.
- `system`: health, readiness, sürüm ve operasyon bilgisi.

Modüller aynı Express process ve SQLite veritabanında çalışır; dışarıdan tek API'dir. Modül sınırları gelecekte servis ayırmak için değil, domain sahipliğini ve test edilebilirliği korumak için vardır.

## Ortak paketler

- `@ohhike/contracts`: HTTP sınırındaki request/response şemaları ve paylaşılan tipler.
- `@ohhike/design-tokens`: light/dark semantik token kaynakları.
- `@ohhike/ui`: web/landing ortak erişilebilir bileşenleri.
- `@ohhike/config`: güvenli, secrets içermeyen ortak env sözleşmeleri.

React Native web UI bileşenini paylaşmaz; token, dil ve sözleşme paylaşır.

## Temel kararlar

- [[70 Kararlar/ADR-0001 - Monorepo ve Paket Yöneticisi|ADR-0001]] — tek repo.
- [[70 Kararlar/ADR-0002 - Başlangıç Teknoloji Yığını|ADR-0002]] — React, React Native, Express, Better Auth, SQLite.
- [[70 Kararlar/ADR-0003 - Self-host Önceliği|ADR-0003]] — self-host birincil kısıt.
- [[70 Kararlar/ADR-0004 - Modüler Monolit Backend|ADR-0004]] — tek process içinde domain sınırları.
