---
id: rehber-adr-yazma
baslik: Rehber - ADR Yazma
tip: rehber
durum: aktif
alan: sistem
guncellenme: 2026-08-11
ozet: Kalıcı mimari kararların ne zaman ve hangi yapıyla kaydedileceğini anlatır.
---

# Rehber - ADR Yazma

## Ne zaman ADR gerekir?

- Birden fazla uygulamayı veya paket sınırını etkileyen teknoloji seçimi.
- Geri çevrilmesi migration, veri kaybı veya geniş yeniden yazım gerektiren karar.
- Güvenlik, veri sahipliği, dağıtım veya self-host sözleşmesi.
- Ekipte gelecekte yeniden tartışılması muhtemel bir tercih.

Dosya adı sıradaki numarayla `ADR-0004 - Kısa Karar Adı.md` biçiminde oluşturulur. `99 Şablonlar/Şablon - ADR.md` içeriği kullanılır.

## Yazım ilkeleri

- Bağlamda problemi ve kısıtları anlat.
- Karar bölümünde seçimi tek anlamlı yaz.
- Sonuçlarda hem faydayı hem maliyeti belirt.
- Alternatifleri neden seçilmedikleriyle kısaca kaydet.
- Karar değişirse eski metni gizlice dönüştürme. Yeni ADR yaz, eskisinin durumunu `geçersiz kılan` bağlantısıyla belirt ve metadata durumunu `arsivlendi` yap.
