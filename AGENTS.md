# Ohhike çalışma sözleşmesi

Bu dosya, depoda çalışan insan ve yapay zekâ ajanlarının ortak bağlam protokolüdür.

## Her işten önce

1. `Ohhike Obsidian Vault/Harita.md` dosyasını aç.
2. İş alanının `* Durumu.md` notunu oku.
3. İlgili `Rehber - *` ve `ADR-*` notlarını seçip oku.
4. Ancak bundan sonra koda ve yapılandırmaya geç.

## Kaynak gerçeklik sırası

- Çalışan davranış için kaynak gerçeklik koddur.
- Güncel alan resmi ve sıradaki iş için kaynak gerçeklik `40 Durum/` notlarıdır.
- Bir kararın gerekçesi için kaynak gerçeklik `70 Kararlar/ADR-*` notlarıdır.
- Uygulama yöntemi için kaynak gerçeklik `50 Rehberler/` notlarıdır.
- Gelecek tasarım için kaynak gerçeklik `60 Planlar/` notlarıdır; plan, tamamlanmış davranış gibi yazılmaz.
- `90 Arşiv/` yalnızca geçmiş içindir ve güncel yönlendirme kaynağı değildir.

## Değişiklik tamamlanmadan önce

- Yapısal, ürünsel veya mimari davranış değiştiyse ilgili durum notunu aynı turda güncelle.
- Yeni ya da tersine çevrilmesi maliyetli bir karar alındıysa yeni ADR ekle; eski ADR'yi sessizce yeniden yazma.
- Tamamlanan planı güncel durum notlarına yansıt ve gerekiyorsa arşivle.
- `Harita.md` elle düzenlenmez. `pnpm vault:index` ile üretilir.
- Son olarak `pnpm vault:check` çalıştırılır.

## Bağlam bütçesi

Bir işe başlarken bütün Vault'u yükleme. Önce Harita, sonra tek alan durumu, ardından yalnızca doğrudan ilgili rehber/ADR/plan notlarını oku. Notları kısa, bağlantılı ve tek sorumluluklu tut.
