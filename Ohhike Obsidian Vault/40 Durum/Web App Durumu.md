---
id: durum-web-app
baslik: Web App Durumu
tip: durum
durum: planlandi
alan: web
guncellenme: 2026-08-11
ozet: Giriş yapılabilen React web uygulamasının canlı teknik durumunu ve sıradaki işlerini tutar.
---

# Web App Durumu

## Çalışan durum

- Workspace: `apps/web`
- Yalnızca paket kimliği ve sorumluluk README'si var.
- React runtime, auth entegrasyonu, route ve ürün ekranları henüz yok.

## İlk dikey dilim

Önce veri gerektirmeyen genel app shell tamamlanır: tema, header, sidebar, route alanları ve temel UI primitive'leri. API foundation'ın ardından ilk gerçek bağlantı system health endpoint'idir; ilk ürün feature'ı auth, ardından aktivite ve Bugün v1'dir.

## Veri politikası

- Mock server, sahte response ve ürün ekranını dolduran sabit JSON kullanılmaz.
- Feature UI yalnız ilgili gerçek endpoint çalıştıktan sonra veri göstermeye başlar.
- Test verisi gerçek Express app ve geçici/yerel SQLite üzerinden oluşturulur.

## Sıradaki

[[60 Planlar/Görevler - Web ve API MVP Backlog|Web/API Backlog]] içindeki `X-001`, `X-002`, `X-006` kararlarından sonra `W-001..W-015` ile web foundation ve genel template'i tamamlamak.
