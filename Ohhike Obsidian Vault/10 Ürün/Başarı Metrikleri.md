---
id: urun-basari-metrikleri
baslik: Başarı Metrikleri
tip: urun
durum: planlandi
alan: urun
guncellenme: 2026-08-11
ozet: MVP değerini gizlilik ve self-host ilkeleriyle uyumlu ölçmek için sinyal ve hesaplamaları tanımlar.
---

# Başarı Metrikleri

## İlke

Ohhike merkezi SaaS telemetry'sini varsaymaz. Ürün metrikleri önce kullanıcının kendi instance'ında hesaplanabilen, sağlık notlarının içeriğini dışarı çıkarmayan sinyallerdir. Herhangi bir merkezi analitik gelecekte eklenirse açık opt-in, veri sözlüğü ve ayrı karar gerekir.

## Kuzey yıldızı sinyali

**Aktif planlı hafta:** Kullanıcının aynı takvim haftasında en az bir plan maddesi oluşturduğu ve en az iki farklı günde aktivite veya tamamlanan plan maddesi bulunduğu hafta.

Bu sinyal yalnızca veri girişi sayısını değil, planlama ile gerçek davranış bağını temsil eder.

## MVP sinyalleri

| Sinyal | Tanım | Neden |
| --- | --- | --- |
| Aktivasyon | İlk 24 saatte ilk aktivite veya plan maddesi. | Kurulumdan değere geçişi gösterir. |
| İlk değer | Aynı yedi günlük dönemde bir plan ve bir tamamlanmış kayıt. | Temel ürün döngüsünü kanıtlar. |
| Haftalık devam | Ardışık iki haftada aktif planlı hafta. | Sürdürülebilir kullanımın erken işareti. |
| Kayıt tamamlama | Açılan aktivite formlarının başarılı kayda oranı. | Form sürtünmesini gösterir. |
| Kayıt süresi | Form açılışından başarılı kayda medyan süre. | Hızlı kayıt ilkesini ölçer. |
| Kurulum başarısı | Temiz kurulumda healthcheck'e ulaşma. | Self-host deneyimini ölçer. |
| Geri yükleme başarısı | Belgeli yedekten doğrulanmış geri yükleme. | Veri sahipliğinin gerçekliğini gösterir. |

## Başlangıç hedefleri

Gerçek kullanıcı tabanı oluşmadan sayılar taahhüt değildir. İlk doğrulama hedefleri:

- Medyan hızlı aktivite kaydı: 30 saniyenin altında.
- Test edilen temiz kurulumların healthcheck başarısı: %90 üzeri.
- Kritik CRUD görevlerinde kullanılabilirlik testi görev tamamlama: 5 katılımcının en az 4'ü.
- İlk değer sinyaline ulaşan aktive kullanıcı oranı: keşif döneminde izlenecek, veri sonrası hedeflenecek.

## Toplanmaması gerekenler

- Aktivite veya beslenme notlarının metni.
- Parola, token, cookie veya secret.
- Açık opt-in olmadan merkezi sunucuya instance URL/IP.
- Gereksiz kesin konum veya GPS verisi.
- Kullanıcıya tıbbi profil çıkaran türetilmiş skorlar.

## Kalitatif doğrulama

- Beş hedef kullanıcıyla ilk kayıt ve haftalık plan görevi.
- Self-host deneyimi farklı seviyede üç kullanıcıyla temiz kurulum gözlemi.
- `Bugün` ekranında “şimdi ne yapmalıyım?” sorusunun yardımsız yanıtlanması.
- Maskot ve mikro metinlerin motive edici mi, çocukça/utandırıcı mı algılandığının görüşmesi.
