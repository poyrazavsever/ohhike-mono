---
id: sistem-context-yonetimi
baslik: Context Yönetimi
tip: sistem
durum: aktif
alan: genel
guncellenme: 2026-08-11
ozet: İnsanların ve ajanların yalnızca gerekli proje bağlamını güvenilir biçimde yüklemesini sağlar.
---

# Context Yönetimi

Vault'un amacı bütün belgeleri her işe taşımak değil, doğru küçük bağlam kümesini hızlıca seçmektir.

## Minimum bağlam paketi

```text
Harita
  + iş alanına ait tek canlı Durum notu
  + doğrudan ilgili en fazla birkaç ADR/Rehber/Plan
  + değişecek kod ve testler
```

## Not sınırları

- Bir `Durum` notu tek uygulama veya alanı anlatır.
- Bir ADR tek kararı kapsar.
- Bir rehber tek tekrarlanabilir görevi anlatır.
- Büyük planlar fazlara ayrılır; günlük ilerleme günlüğüne dönüşmez.
- Özet frontmatter alanı bir cümlede notun ne zaman açılması gerektiğini anlatır.

## Güncellik

`guncellenme` tarihi içerik anlamlı biçimde değiştiğinde güncellenir. Sadece biçim değişikliği tarihi ilerletmez. Kod ile not çelişiyorsa çalışan davranış doğrulanır, ardından ilgili durum notu aynı değişiklikte düzeltilir.

## Otomasyon

- `pnpm vault:index`: frontmatter verisinden `Harita.md` üretir.
- `pnpm vault:index:check`: üretilen haritanın güncel olup olmadığını kontrol eder.
- `pnpm vault:lint`: zorunlu metadata, benzersiz kimlik, durum/tip değerleri ve wiki bağlantılarını doğrular.
- `pnpm vault:check`: iki kontrolü birlikte çalıştırır.
