---
id: sistem-p0-izlenebilirlik-matrisi
baslik: P0 İzlenebilirlik Matrisi
tip: sistem
durum: aktif
alan: sistem
guncellenme: 2026-08-12
ozet: Web ve API MVP P0 gereksinimlerini çalışan kod, otomatik test ve açık manuel kabul kanıtlarına bağlar.
---

# P0 İzlenebilirlik Matrisi

## Web ve API çekirdeği

| Gereksinim | Uygulama kanıtı | Otomatik kabul |
| --- | --- | --- |
| AUTH-01, AUTH-02 | Better Auth email/parola, tek bootstrap signup, protected route, logout | `auth.integration.test.ts`, `auth-flow.integration.test.ts` |
| AUTH-03 | Domain repository'lerinde zorunlu `userId`, dış kullanıcıya 404 | Activity/planning/nutrition sahiplik testleri |
| AUTH-06 | Owner-only kullanıcı listeleme/oluşturma, session bırakmayan Better Auth hesap açma | `auth.integration.test.ts`; web form akışı manuel kabul açık |
| ACT-01..ACT-05 | Activity CRUD, Today ve Kayıtlar gerçek API akışları | `activity.integration.test.ts`, `activity-flow.integration.test.ts` |
| NUT-01..NUT-05 | Ayrı Beslenme route'u, FTS katalog, gramaj, atomik öğün snapshot'ı, tarih filtresi ve sahiplik | `nutrition.integration.test.ts`; web görsel/klavye akışı manuel kabul açık |
| PLN-01..PLN-04 | Week/PlanItem CRUD, complete ve aynı hafta move | `planning.integration.test.ts`, `planning-flow.integration.test.ts` |
| SET-01, SET-02 | `PATCH /me/preferences`, IANA timezone ve server/local tema senkronu | `auth.integration.test.ts`, `settings-form-schema.test.ts`, `release-flow.integration.test.ts` |

## Release ve kalite kanıtı

| Alan | Kanıt | Durum |
| --- | --- | --- |
| Temiz kurulum ve restart kalıcılığı | Migration → auth → preferences → activity → plan → nutrition; katalog/öğün API kalıcılığı | Otomatik integration testleri geçiyor |
| Şema/backup/restore | Pending/applied/incompatible readiness, online backup, integrity ve temiz hedef restore | API integration testleri geçiyor |
| Güvenlik | Exact CORS, secure cookie, body limit, Helmet, rate limit, body içermeyen log | Production-benzeri API testleri geçiyor |
| Dependency | `pnpm audit --prod` | Bilinen açık yok — 2026-08-12 |
| Query/SQLite busy | Kritik domain indexleri, FTS5 katalog araması ve sınırlı busy timeout yazma testi | API integration testi geçiyor |
| Self-host dağıtım | Üç OCI image, migration servisi, internal API, localhost bind, kalıcı volume ve backup/restore | `pnpm selfhost:smoke` gerçek container akışında geçiyor |
| Responsive/a11y | 320/768/1024/1440 CSS kırılımları, semantik label/role/focus component testleri | Otomatik testler geçiyor; bağlı tarayıcı olmadığı için 200% zoom ve görsel tur manuel açık |

## Sonraki platform kapsamı

`AUTH-04` mobile instance URL doğrulamasıdır; web/API çekirdeğinin Faz 7 kapısını bloke etmez ve Mobile fazında aynı health/readiness/compatibility contract'ıyla uygulanacaktır. `SET-03` P1 ölçü birimidir ve bu fazda bilinçli olarak eklenmemiştir.

Kaynaklar: [[10 Ürün/PRD - Ohhike MVP|PRD]], [[60 Planlar/Görevler - Web ve API MVP Backlog|Web/API Backlog]], [[40 Durum/Genel Durum|Genel Durum]].
