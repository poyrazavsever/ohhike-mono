# Ohhike release checklist

Bu liste her `v*.*.*` tag'inden önce uygulanır. Otomatik maddeler CI tarafından tekrar çalıştırılır; manuel maddeler release notuna kanıt olarak eklenir.

## Kod ve dependency

- [ ] Çalışma ağacı temiz ve hedef commit `main` üzerinde.
- [ ] `pnpm install --frozen-lockfile`
- [ ] `pnpm typecheck`
- [ ] `pnpm lint`
- [ ] `pnpm test`
- [ ] `pnpm build`
- [ ] `pnpm audit --prod`

## Self-host operasyonu

- [ ] `pnpm selfhost:smoke`
- [ ] Temiz migration tamamlandı ve `/api/v1/system/ready` `200` döndü.
- [ ] Signup → session → gerçek domain yazma → restart sonrası okuma doğrulandı.
- [ ] Online backup ve temiz hedef restore başarılı.
- [ ] Upgrade öncesi sabit image tag'i ve release notu hazır.
- [ ] amd64 ve arm64 image manifestleri GHCR'da mevcut.

## Production güvenliği

- [ ] `WEB_ORIGIN` gerçek HTTPS Web App origin'iyle birebir aynı.
- [ ] Instance'a özel, rastgele `BETTER_AUTH_SECRET` kullanılıyor.
- [ ] API host portu public değil; yalnız Web gateway üzerinden ulaşılıyor.
- [ ] Reverse proxy HTTPS, request size ve güvenilir proxy zinciri doğrulandı.
- [ ] İlk kullanıcı oluşturulduktan sonra signup politikası yeniden değerlendirildi.
- [ ] SQLite volume ve yedek dosyası izinleri kontrol edildi.

## Tarayıcı kabulü

- [ ] Web App: 320, 390, 768, 1024 ve 1440px genişlikleri.
- [ ] Landing: 390, 768 ve 1440px genişlikleri.
- [ ] Light, dark ve system tema; first-paint parlaması yok.
- [ ] 200% zoom'da içerik ve kritik eylem kaybı yok.
- [ ] Klavye sırası, focus görünürlüğü, dialog/sheet focus trap ve Escape davranışı.
- [ ] Login, signup, Bugün, Haftam, Kayıtlar, Beslenme ve Ayarlar akışları gerçek servisle smoke edildi.
- [ ] Tarayıcı konsolunda beklenmeyen error/warning yok.
- [ ] Landing Lighthouse hedefleri: Performance ≥ 90, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.

## Release çıktısı

- [ ] `CHANGELOG.md` güncellendi.
- [ ] Migration/config/breaking değişiklikleri release notunda açıklandı.
- [ ] Lisans ve `SECURITY.md` repository kökünde güncel.
- [ ] Tag SemVer biçiminde ve geri dönüşte kullanılacak önceki tag belgeli.
