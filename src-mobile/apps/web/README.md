# @ohhike/web

Ohhike'ın React tabanlı ana web istemcisi. Responsive shell, light/dark/system tema, gerçek auth/preferences, activity, planning, nutrition ve Today akışları çalışır.

```bash
pnpm --filter @ohhike/web dev
pnpm --filter @ohhike/web test
pnpm --filter @ohhike/web build
```

Session bilinmeden uygulama shell'i render edilmez; logout veya session expiry sonrası session cache'i temizlenir. Ayarlar temayı ve IANA saat dilimini gerçek kullanıcı tercihine kaydeder. Operatör hesapları ayrı `/settings/users` sayfasında gerçek API verisiyle hesapları listeler ve yeni kullanıcı oluşturur. Offline/retry davranışı ortaktır, route'lar production bundle'da ayrılır ve domain sayfaları sahte kayıt göstermez. Güncel kaynak: `Ohhike Obsidian Vault/40 Durum/Web App Durumu.md`.
