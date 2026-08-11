---
id: baslangic-vault-sozlesmesi
baslik: Vault Sözleşmesi
tip: baslangic
durum: aktif
alan: genel
guncellenme: 2026-08-11
ozet: Ohhike Vault içindeki not rollerini ve bilgi güncelleme kurallarını tanımlar.
---

# Vault Sözleşmesi

Bu Vault uygulamanın çalışan bir parçası değil, Ohhike projesinin kalıcı hafızasıdır. Kodun ne yaptığını tekrar etmekten çok, kodun çevresindeki güncel resmi, gerekçeyi ve sıradaki işi korur.

## Okuma sırası

1. [[Harita|Harita]] üzerinden ilgili alanı bul.
2. İlgili `Durum` notunu okuyarak canlı resmi edin.
3. Gerekliyse bir `Rehber`, `ADR` veya aktif `Plan` aç.
4. Kodu incele; davranış konusunda son söz çalışan koddadır.

## Yazma kuralları

- Durum notu yalnızca bugünün gerçekliğini anlatır; uzun geçmiş tutmaz.
- ADR, kabul edilmiş ve geri çevrilmesi maliyetli kararın gerekçesidir. Karar değişirse yeni ADR yazılır ve eskisi geçersiz işaretlenir.
- Rehber, tekrar uygulanabilen ve doğrulanabilen bir yöntem verir.
- Plan, yapılmamış işi açıkça plan olarak anlatır.
- Tamamlanıp güncelliğini yitiren planlar `90 Arşiv/` altına taşınır.
- `Harita.md` elle düzenlenmez.

## Tamamlama kapısı

Yapısal bir değişiklik ancak ilgili Vault notu güncellenip `pnpm vault:check` başarılı olduğunda tamamlanmış sayılır.
