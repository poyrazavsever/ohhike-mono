# @ohhike/api

Ohhike'ın Express 5 ve SQLite tabanlı MVP API'si. Better Auth oturumu, preference, activity, planning, nutrition, Today v3, schema readiness ve backup/restore operasyonları çalışır.

```bash
pnpm --filter @ohhike/api db:migrate
pnpm --filter @ohhike/api db:backup
pnpm --filter @ohhike/api db:restore /path/backup.sqlite /path/new-database.sqlite
pnpm --filter @ohhike/api auth:generate
pnpm --filter @ohhike/api dev
pnpm --filter @ohhike/api test
pnpm --filter @ohhike/api build
pnpm --filter @ohhike/api start
```

Better Auth handler'ı `/api/auth/*`, kayıt politikası `/api/v1/auth/policy`, kullanıcı görünümü `/api/v1/me` ve tercih güncellemesi `/api/v1/me/preferences` altındadır. Kayıt herkese açıktır ve `SIGN_UP_ENABLED=false` ile kapatılır. Kullanıcı yönetimi (`GET/POST /api/v1/users`) yalnızca `OPERATOR_USER_IDS` içindeki hesaplara açıktır. Sistem endpoint'leri `/api/v1/system/health`, `/ready` ve `/compatibility` altında kalır. `/ready`, uygulanan ve beklenen şema sürümünü de raporlar.

`auth:generate`, kurulu Better Auth sürümünden Drizzle şemasını yeniler; ardından fark varsa `db:generate` ile versiyonlanan SQL migration üretilmelidir.

Güncel kaynak: `Ohhike Obsidian Vault/40 Durum/Backend Durumu.md`.
