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

Health endpoint, doğrulanmış ortam ayarları ve ilk migration ile çalışan minimal API kurmak; ardından auth dikey dilimini eklemek.
