---
id: plan-temel-uygulama-kurulumu
baslik: Plan - Temel Uygulama Kurulumu
tip: arsiv
durum: arsivlendi
alan: sistem
guncellenme: 2026-08-11
ozet: Dört uygulamayı birlikte başlatan eski genel kurulum planıdır ve Web/API sıralı planıyla değiştirilmiştir.
---

# Plan - Temel Uygulama Kurulumu

> [!warning] Arşivlendi
> Bu plan uygulanmadan önce teslimat sırası değiştirildi. Güncel kaynak [[60 Planlar/Plan - Web ve API Paralel Geliştirme|Plan - Web ve API Paralel Geliştirme]] notudur.

## Eski amaç

Dört uygulamayı aynı temel faz içinde ayağa kaldırmak; kökten lint/typecheck çalıştırmak ve web/mobile istemcilerini health endpoint'ine bağlamak.

## Neden değiştirildi?

Ürün geliştirme sırası açıkça şu hale getirildi:

```text
Web + API → Landing → Mobile
```

Web ve API önce gerçek veri kullanan küçük dikey dilimlerle kararlılaştırılacak. Landing çalışan ürünün gerçek davranışını anlatacak; mobile ise kararlı API contract'larını tüketecek. Böylece dört runtime'ı erken aynı anda kurmanın bağlam ve entegrasyon maliyeti önlenir.
