---
id: rehber-workspace-ekleme
baslik: Rehber - Workspace Ekleme
tip: rehber
durum: aktif
alan: sistem
guncellenme: 2026-12-31
ozet: Monorepoya yeni uygulama veya ortak paket eklerken korunacak sınırları ve kontrolleri listeler.
---

# Rehber - Workspace Ekleme

1. Çalışan ürün uygulamasını `src-mobile/apps/<ad>` veya `src-website/apps/<ad>`, paylaşılabilir kodu `src-mobile/packages/<ad>` altına koy.
2. Paket adını `@ohhike/<ad>` biçiminde ve `private: true` olarak tanımla.
3. Uygulamanın başka bir uygulamanın kaynak kodunu doğrudan import etmediğini doğrula.
4. Gerekli `build`, `dev`, `lint`, `typecheck` ve `test` scriptlerini yalnızca gerçekten çalıştıklarında ekle.
5. Turborepo çıktıları standart dışıysa `turbo.json` görev çıktısını güncelle.
6. `30 Sistem/Repo Yapısı.md` ile ilgili canlı durum notunu aynı değişiklikte güncelle.
7. `pnpm vault:index && pnpm vault:check` çalıştır.

Yeni workspace yalnızca boş klasör üretmemeli; sorumluluğu, tüketicileri ve bağımlılık yönü açık olmalıdır.
