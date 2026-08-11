---
id: plan-temel-uygulama-kurulumu
baslik: Plan - Temel Uygulama Kurulumu
tip: plan
durum: planlandi
alan: sistem
guncellenme: 2026-08-11
ozet: İskelet workspace'leri çalışan uygulamalara dönüştürecek yakın dönem teknik adımları tanımlar.
---

# Plan - Temel Uygulama Kurulumu

## Çıkış ölçütü

Dört uygulama yerel geliştirmede başlatılabilir; repo kökünden lint ve typecheck çalışır; web/mobile minimal API health yanıtını gösterebilir; kararlar Vault'a kaydedilmiştir.

## Adımlar

1. Landing ve web için React build/routing seçeneklerini değerlendirip ADR yaz.
2. Mobile için Expo veya bare React Native seçimini ADR ile kaydet.
3. Express API'yi doğrulanmış env ve `/health` endpoint'iyle kur.
4. SQLite erişimi ve migration aracını seçip ilk migration'ı oluştur.
5. `contracts` paketinde health sözleşmesiyle ilk uçtan uca bağı kur.
6. Ortak TypeScript, lint, format ve test ayarlarını `tooling/` altında kur.
7. Yerel geliştirme komutlarını ve `.env.example` dosyalarını ekle.
8. Her canlı durum notunu gerçek çalışan duruma göre güncelle.

## Bu planda olmayanlar

Tam auth, aktivite domain'i ve üretim dağıtımı bu kurulumun ardından gelen dikey dilimlerdir.
