---
id: adr-0003-self-host
baslik: ADR-0003 - Self-host Önceliği
tip: karar
durum: arsivlendi
alan: urun
guncellenme: 2026-12-31
ozet: Self-host edilebilirliğin sonradan eklenecek bir özellik değil temel ürün kısıtı olduğunu kaydeder.
---

# ADR-0003 - Self-host Önceliği

> Geçersiz kılındı — 2026-12-31: [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]].

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Ohhike'ın ayırt edici değeri, geliştiricilerin kişisel sağlık ve hareket verisini kendi altyapısında çalıştırabilmesidir. Self-hosting sona bırakılırsa veri depolama, yapılandırma ve istemci adresleme kararları bunu pahalı hale getirebilir.

## Karar

Self-host edilebilirlik bütün backend ve istemci tasarımlarında birincil kısıttır. Sistem ilk sürümde tek instance ve küçük kullanıcı grubu için optimize edilir. Veri dizini, API temel adresi, secrets, yedekleme ve sürüm yükseltme yolları açıkça yapılandırılabilir olmalıdır.

## Sonuçlar

- Mobile ve web istemcileri sabit yalnızca-SaaS API adresine gömülmez.
- Sunucu dış yönetilen servislere zorunlu bağımlılık eklemez.
- SQLite dosyası ve kullanıcı yüklemeleri için kalıcı volume sözleşmesi gerekir.
- Güvenli cookie/origin varsayılanları ile ters proxy kurulumu belgelenmelidir.
- Telemetri varsayılan olarak zorunlu veya gizli biçimde etkin olamaz.

## Alternatifler

- Önce yalnızca yönetilen SaaS: ilk deploy kolaylaşır, fakat ürünün temel farklılaştırıcısını erteler.
- Her ölçekte dağıtık mimari: erken aşamada gereksiz operasyon ve geliştirme maliyeti getirir.
