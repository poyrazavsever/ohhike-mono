---
id: rehber-vault-kullanimi
baslik: Rehber - Vault Kullanımı
tip: rehber
durum: aktif
alan: genel
guncellenme: 2026-08-11
ozet: Bir iş sırasında doğru notları bulma, güncelleme ve doğrulama adımlarını açıklar.
---

# Rehber - Vault Kullanımı

## İşe başlarken

1. `Harita.md` dosyasını aç.
2. Değişecek alanın canlı durum notunu seç.
3. Harita özetlerinden doğrudan ilgili rehber, ADR veya planları aç.
4. Çalışan gerçekliği kod ve testlerle doğrula.

## İş biterken

1. Yapısal gerçeklik değiştiyse ilgili `* Durumu.md` notunu güncelle.
2. Yeni bir mimari karar varsa [[50 Rehberler/Rehber - ADR Yazma|Rehber - ADR Yazma]] ile ADR ekle.
3. Plan tamamlandıysa sonucu durum notuna taşı; tarihi bilgi gerekiyorsa planı arşivle.
4. Değişen her notun `guncellenme` tarihini güncelle.
5. Aşağıdaki kapıyı çalıştır:

```bash
pnpm vault:index
pnpm vault:check
```

## Yeni not

- `99 Şablonlar/` altındaki uygun şablonu kopyala.
- Benzersiz, kalıcı ve küçük harfli bir `id` seç.
- `ozet` alanında notun ne zaman okunacağını tek cümlede anlat.
- Başka notlara mümkünse Vault köküne göre tam wiki yolu kullan.
- Harita'yı elle düzenleme; indeks komutu yeni notu tipine göre yerleştirir.
