---
id: urun-mvp-kapsami
baslik: MVP Kapsamı
tip: urun
durum: aktif
alan: urun
guncellenme: 2026-12-31
ozet: İlk sürümün özellik, öncelik, kabul ölçütü ve kapsam dışı sınırlarını tanımlar.
---

# MVP Kapsamı

> Self-host ve açık kaynakla ilgili bölümler [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]] ile geçersizdir. Güncel yol: [[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]].

Bu not MVP'nin ürün sınırıdır. Ayrıntılı gereksinimler [[10 Ürün/PRD - Ohhike MVP|PRD - Ohhike MVP]], teslimat sırası [[60 Planlar/Plan - MVP Yol Haritası|Plan - MVP Yol Haritası]] içindedir.

## MVP hipotezi

Yazılımcılar; hareket, beslenme ve haftalık planı aynı sade akışta birkaç dakikadan az sürede yönetebilir ve verilerini kendi sunucularında tutabilirlerse Ohhike'ı haftalık rutinlerinin parçası yapar.

## Birincil kullanıcı sonucu

Kullanıcı bir haftayı planlar, bugün için ne yapacağını görür, yaptığı aktiviteyi hızla kaydeder ve haftanın ilerlemesini tek ekranda anlayabilir.

## Must — MVP çıkışı için zorunlu

### Kimlik ve instance bağlantısı

- E-posta ve parola ile hesap oluşturma, giriş ve çıkış.
- Web'de instance tarafından sunulan API'ye güvenli erişim.
- Mobile'da kullanıcının self-host instance adresini tanımlayabilmesi ve bağlantıyı doğrulayabilmesi.
- Kullanıcının yalnızca kendi verisine erişebilmesi.

### Bugün

- Bugünün plan maddelerini ve tamamlanan aktivitelerini tek görünümde gösterme.
- Hızlı aktivite ekleme eylemi.
- Plan maddesini tamamlandı veya tamamlanmadı olarak işaretleme.
- Boş gün için yargılamayan, eyleme çağıran boş durum.

### Aktivite takibi

- Yürüyüş ve koşu için tarih/saat, süre, isteğe bağlı mesafe ve not.
- Fitness, futbol, basketbol veya serbest adla ek spor kaydı.
- Aktiviteyi listeleme, düzenleme ve silme.
- Süre ve mesafe alanlarında geçerli değer kontrolü.

### Beslenme takibi

- Bir güne bağlı öğün veya günlük özet kaydı.
- Kalori değerini isteğe bağlı tutma; kullanıcı yalnızca not da kaydedebilir.
- Kaydı listeleme, düzenleme ve silme.
- Tıbbi öneri veya otomatik diyet reçetesi sunmama.

### Haftalık plan

- Haftayı Pazartesi başlangıçlı yedi gün olarak görme.
- Bir güne `aktivite`, `beslenme` veya `genel` kategorisinde plan maddesi ekleme.
- Madde başlığı, isteğe bağlı hedef/açıklama ve tamamlanma durumu.
- Plan maddesini düzenleme, silme ve günler arasında taşıma.

### Self-host temeli

- Tek instance için belgelenmiş kurulum.
- Kalıcı SQLite veri yolu ve zorunlu secrets için açık environment sözleşmesi.
- Healthcheck endpoint'i.
- Yedekleme ve geri yükleme için ilk operasyon rehberi.
- Uygulama içinde zorunlu üçüncü taraf analitik veya dış veri servisi bulunmaması.

## Should — zaman kalırsa veya ilk bakım sürümü

- Kullanıcının tercih ettiği mesafe birimini kilometre/mil olarak seçmesi.
- Haftalık dakika, aktivite sayısı ve tamamlanan plan maddesi özeti.
- Hızlı tekrar için son kullanılan aktivite türleri.
- Tema tercihi olarak açık, koyu ve sistem seçenekleri.
- Hesap verisini taşınabilir biçimde dışa aktarma.

Tema teknik olarak ilk arayüzden itibaren desteklenecek olsa da gelişmiş kişiselleştirme MVP kapsamı değildir.

## Could — doğrulama sonrası

- Basit hatırlatmalar ve bildirimler.
- Aktivite şablonları.
- PWA/offline kayıt kuyruğu.
- CSV içe aktarma.
- Bir instance içinde davetle birden fazla kullanıcı.

## MVP dışında

- Sosyal akış, arkadaşlık, liderlik tablosu ve rekabet.
- Giyilebilir cihaz, Apple Health veya Health Connect entegrasyonu.
- GPS rotasının arka planda canlı kaydı.
- Otomatik kalori yakımı hesabı, tıbbi öneri veya teşhis.
- Makro besin hedefleri ve ayrıntılı yiyecek veri tabanı.
- Antrenör pazaryeri, abonelik ve ödeme.
- Kurumsal yönetim paneli ve çok kiracılı SaaS operasyonları.
- Gerçek zamanlı eşzamanlı ortak düzenleme.

## MVP kabul kapısı

MVP aşağıdakilerin tümü doğrulandığında çıkar:

1. Yeni bir kullanıcı self-host instance'a bağlanıp hesap oluşturabilir.
2. Web ve mobile üzerinden aktivite ekleyip aynı veriyi görebilir.
3. Haftalık plan oluşturup bugünün maddesini tamamlayabilir.
4. Başka bir kullanıcının kayıtlarına erişim entegrasyon testleriyle engellenir.
5. Instance yeniden başladığında SQLite verisi korunur.
6. Yedekten geri yükleme belgelenmiş temiz kurulumda doğrulanır.
7. Light/dark temalarda kritik akışlar klavye, ekran okuyucu etiketi ve kontrast kontrolünden geçer.
8. Temel akışlarda istemci tarafında yakalanmamış hata bulunmaz.

## Kapsam karar kuralı

Yeni bir öneri MVP'ye ancak birincil kullanıcı sonucunu tamamlamak, veri güvenliğini sağlamak veya self-host kurulumu çalışır kılmak için gerekliyse girer. Diğer fikirler plan notuna alınır; doğrudan uygulamaya eklenmez.
