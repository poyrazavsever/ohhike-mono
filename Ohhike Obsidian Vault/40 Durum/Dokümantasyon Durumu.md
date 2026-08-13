---
id: durum-dokumantasyon
baslik: Dokümantasyon Durumu
tip: durum
durum: aktif
alan: genel
guncellenme: 2026-08-13
ozet: Ürün, sistem ve design system belgelerinin güncel kapsamını ve uygulamayla senkronizasyon sorumluluğunu tutar.
---

# Dokümantasyon Durumu

## Hazır kaynaklar

### Ürün

- Ürün vizyonu ve alan sözlüğü.
- Ana [[10 Ürün/PRD - Ohhike MVP|PRD]].
- P0/P1/P2 ayrımlı [[10 Ürün/MVP Kapsamı|MVP Kapsamı]].
- Kritik kullanıcı akışları ve başarı metrikleri.
- Faz/çıkış kapılı MVP yol haritası.
- Web shell → API foundation → gerçek servisli feature dilimleri için atomik Web/API backlog ve yürütme planı.

### Sistem

- MVP container ve modüler monolit mimarisi.
- API sözleşme yaklaşımı ve aday endpoint haritası.
- Veri modeli, constraint/index ve zaman politikası.
- Self-host volume, health, backup, restore ve upgrade tasarımı.
- Güvenlik/gizlilik modeli ve release kapısı.

### Tasarım

- Referans görselden türetilen stil yönü ve kopyalanmayacak noktalar.
- Light/dark semantik palet ve platform bağımsız tokenlar.
- Manrope temelli tipografi, 4px spacing ve responsive shell.
- MVP component anatomileri ve state'leri.
- Tema, erişilebilirlik, motion ve içerik dili kabul kuralları.

### Uygulama kararları

- Kök repo README'si Türkçe ve İngilizce olarak proje amacını, monorepo ve modüler monolit mimarisini, veri/kimlik modelini, same-origin deployment topolojisini ve repository sınırlarını anlatıyor; geçici MVP listesi veya geliştirme süreci dili taşımıyor. İki dil light/dark ortama göre değişen logo ve karşılıklı dil bağlantılarıyla birbirine bağlanıyor.
- Vite/React Router, query/form ve istemci klasör sınırı: ADR-0006.
- `better-sqlite3` + Drizzle migration/query kararı ve gerçek spike kanıtı: ADR-0007.
- Zod contract, kök kalite görevleri, env secret sınırı ve gerçek servisli test politikası: ADR-0008.
- Express ESM runtime, app/process ayrımı ve Faz 2 script sözleşmesi: ADR-0009.
- Web/API planında Faz 0 ve Faz 1 canlı yürütme durumu.
- Faz 2 Express/SQLite/web health bağlantısı, kesin env sınırı ve çalıştırma komutları README ile canlı durum notlarına işlendi.
- Faz 3 Better Auth/Drizzle, same-origin cookie ve sahiplik context kararı ADR-0010; çalışan endpoint/schema/env ayrıntıları API, veri, güvenlik ve durum notlarına işlendi.
- Faz 4 Activity/Today v1 uygulaması ADR-0011 ile kaydedildi; activity endpoint'leri, veri constraint'leri, timezone/ownership semantiği ve gerçek web akışı durum notlarına işlendi.
- Faz 5 Week/PlanItem/Today v2 uygulaması ADR-0012 ile kaydedildi; planning endpoint'leri, local-date/hafta/complete/move semantiği ve gerçek web akışı durum notlarına işlendi.
- Faz 6 Nutrition/Today v3 uygulaması ADR-0013 ile kaydedildi; nullable kalori, local-date, dürüst toplam, sahiplik ve ayrı Today bileşim router'ı sistem/durum notlarına işlendi.
- Faz 7 preference, release hardening ve SQLite operasyon politikası ADR-0014 ile kaydedildi; çalışan migration/backup/restore komutları ayrı rehbere işlendi.
- P0 requirement → kod/test/manuel kabul ilişkisi [[30 Sistem/P0 İzlenebilirlik Matrisi|P0 İzlenebilirlik Matrisi]] notunda güncel tutuluyor.
- Docker Compose/OCI dağıtım topolojisi ADR-0016 ile; operatör akışı [[50 Rehberler/Rehber - Self-host Yayını|Self-host Yayını Rehberi]] ve `docs/SELF_HOSTING.md` ile kaydedildi.
- Dokploy kaynak deploy'u için zorunlu `./compose.yml` path'i, Web/Landing domain-port eşlemesi ve API'nin internal kalması `docs/SELF_HOSTING.md` içinde açıkça belgelenir.
- Repository `SECURITY.md`, `CHANGELOG.md`, `docs/RELEASE_CHECKLIST.md`, CI kalite/self-host smoke ve multi-arch image release workflow'una sahiptir.
- Landing demo hedefinin public `VITE_APP_SITE_URL`/`APP_SITE_URL` yapılandırması uygulama ve self-host rehberlerinde belgelenir; demo hesabı bir secret olarak değerlendirilmez.

## Henüz olmayan

- Çalışan uygulamaya dayalı ekran spesifikasyonları ve gerçek screenshotlar.
- Domain endpoint'lerini kapsayan OpenAPI referansı; system, auth, activity, planning ve nutrition endpoint contract'ları kod ve API Tasarım Sözleşmesi'nde mevcut.
- Gerçek auth ekran screenshotları ve bağlı tarayıcı responsive kabul kaydı.
- Public kullanım ve dağıtım lisansı; ürün sahibi ilk public tag öncesi lisans modelini seçmelidir.

Bu içerikler kod uygulanmadan “tamamlandı” kabul edilmez. İlgili fazda canlı durum ve rehber notları gerçek komut/davranışla güncellenir.

## Senkronizasyon kuralı

PRD requirement veya mimari karar değiştiğinde etkilenen MVP kapsamı, plan, ADR ve design system bağlantıları aynı turda gözden geçirilir. Harita elle güncellenmez.
