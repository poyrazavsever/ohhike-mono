---
id: durum-backend
baslik: Backend Durumu
tip: durum
durum: planlandi
alan: backend
guncellenme: 2026-08-11
ozet: Express, Better Auth ve SQLite backend alanının canlı teknik durumunu ve sıradaki işlerini tutar.
---

# Backend Durumu

## Çalışan durum

- Workspace: `apps/api`
- Yalnızca paket kimliği ve sorumluluk README'si var.
- Express sunucusu, Better Auth, SQLite bağlantısı, migration ve endpoint henüz yok.

## Kararlaştırılmış yön

- HTTP sunucusu Express.js olacaktır.
- Kimlik ve oturum yönetiminde Better Auth kullanılacaktır.
- Kalıcı veri tek instance için SQLite üzerinde tutulacaktır.
- Veritabanı dosyasına yalnızca backend erişecektir.

## Açık kararlar

- `better-sqlite3` ile doğrudan erişim veya bir query/migration katmanı kullanımı.
- Migration komutları, yedekleme yaklaşımı ve veri dizini sözleşmesi.
- Cookie/session yapılandırması ile web ve mobile auth taşıma ayrıntıları.

## Sıradaki

Web shell kabulünden hemen sonra [[60 Planlar/Görevler - Web ve API MVP Backlog|Web/API Backlog]] içindeki `X-003..X-006` kararlarını kapatmak; ardından `A-001..A-012` ile gerçek SQLite, migration, health/readiness ve integration test tabanını kurmak.

Her feature'da API önce gerçek SQLite üzerinde en küçük happy path'i açar. Web bu servise bağlandıktan sonra validation, sahiplik, hata state'leri ve erişilebilirlik iki hatta paralel tamamlanır.
