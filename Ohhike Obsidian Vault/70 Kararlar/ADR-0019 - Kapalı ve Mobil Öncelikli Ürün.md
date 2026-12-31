---
id: adr-0019-kapali-mobil-oncelikli-urun
baslik: ADR-0019 - Kapalı ve Mobil Öncelikli Ürün
tip: karar
durum: aktif
alan: urun
guncellenme: 2026-12-31
ozet: Ohhike'ı bizim barındırdığımız, mobil öncelikli ve yalnız uygulama içi satın almayla ödeme alan kapalı ürüne çevirir.
---

# ADR-0019 - Kapalı ve Mobil Öncelikli Ürün

## Durum

Kabul edildi — 2026-12-31. [[70 Kararlar/ADR-0003 - Self-host Önceliği|ADR-0003]] ve [[70 Kararlar/ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği|ADR-0017]] geçersizdir.

## Bağlam

Ohhike self-host edilebilir, açık bir proje olarak başladı. Ürün sahibi repoyu private yaptı ve ürünün kapalı, mobil öncelikli ve uygulama içi satın almayla gelir alan bir uygulama olmasına karar verdi. Korunması gereken gerçek kullanıcı verisi yoktur.

## Karar

- Kaynak kod kapalıdır. Kurulum paketi, public image ve self-host rehberi sunulmaz; `deploy/` yalnız kendi ortamımız içindir.
- Ana ürün iOS ve Android uygulamasıdır. Web istemcisi yardımcı yüzeydir.
- Ödeme yalnız App Store ve Google Play uygulama içi satın almasıyla alınır. Web'de ve sitede ödeme alınmaz.
- Kayıt herkese açıktır. `SIGN_UP_ENABLED=false` kaydı tümüyle kapatır.
- İlk kaydolan hesap artık yetki kazanmaz. Kullanıcı yönetimi yalnız sunucudaki `OPERATOR_USER_IDS` listesindeki hesaplara açıktır; liste varsayılan olarak boştur.
- GitHub Actions kendiliğinden çalışmaz; private repoda dakika kotası harcandığı için iş akışları yalnız elle başlatılır.

## Sonuçlar

- Satın alma hakkının otoritesi sunucudur; istemci yalnız gösterir.
- Hesap silme, parola sıfırlama ve e-posta doğrulama mağaza yayınından önce tamamlanmalıdır.
- SQLite tek sunucu sınırını korur; bu sınır yetmezse ölçümle yeniden değerlendirilir.

## Alternatifler

- Self-host'u korumak: kapalı kaynak ve uygulama içi satın alma modeliyle çelişir.
- E-posta adresiyle operatör tanımlamak: doğrulanmamış e-postayla kayıt açıkken adres başkası tarafından alınabilir.
