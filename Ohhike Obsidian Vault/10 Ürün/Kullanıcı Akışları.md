---
id: urun-kullanici-akislari
baslik: Kullanıcı Akışları
tip: urun
durum: planlandi
alan: urun
guncellenme: 2026-08-12
ozet: MVP'nin kritik başlangıç, kayıt, planlama ve geri dönüş akışlarını adım ve hata dallarıyla tanımlar.
---

# Kullanıcı Akışları

## 1. İlk mobile bağlantısı

```mermaid
flowchart TD
  A[Karşılama] --> B[Instance adresi]
  B --> C{URL geçerli mi?}
  C -- Hayır --> D[Alan içi açıklama]
  D --> B
  C -- Evet --> E[Health ve uyumluluk kontrolü]
  E --> F{Bağlantı uygun mu?}
  F -- Hayır --> G[TLS, ağ veya sürüm hatası + yeniden dene]
  G --> B
  F -- Evet --> H[Giriş veya hesap oluştur]
  H --> I[Bugün]
```

Kurallar:

- Kullanıcı yazarken URL sessizce değiştirilmez; normalize edilen değer onay öncesi görünür.
- Production bağlantıda HTTPS beklenir. Yerel geliştirme istisnası açıkça belirtilir.
- Health yanıtı uygulama uyumluluk sürümünü taşıyabilir.
- Kimlik bilgileri bağlantı doğrulanmadan gönderilmez.

## 2. İlk değer anı

1. Kullanıcı Bugün ekranına gelir.
2. Boş durum iki eşit seçenek sunar: `Aktivite ekle` ve `Haftayı planla`.
3. Kullanıcı yaygın aktivite türünü seçer.
4. Süreyi girer; tarih/saat varsayılan olarak şimdidir.
5. Kaydeder ve kaydı Bugün listesinde görür.
6. Panda küçük bir olumlu geri bildirim verir; modal veya konfeti işi engellemez.

## Bootstrap kayıt ve yeni kullanıcı

1. Temiz instance'da ilk ziyaretçi public kayıt formuyla hesabını oluşturur ve instance sahibi olur.
2. Bu kayıttan sonra public kayıt kapanır; login ekranı hesap oluşturma bağlantısını artık göstermez.
3. Instance sahibi `Ayarlar → Kullanıcılar` yolunda ad, e-posta ve geçici parola girer.
4. Yeni hesap owner oturumunu değiştirmeden oluşur. Kullanıcı normal login ekranında kendi bilgileriyle giriş yapar.
5. Owner olmayan hesap kullanıcı yönetimi yüzeyini görmez ve doğrudan API isteğinde yetki hatası alır.

## 3. Aktivite ekleme

### Mutlu yol

`Hızlı ekle → Aktivite → tür → süre → kaydet → listeye dön`

### Alan davranışı

- Tür zorunlu; yürüyüş, koşu ve son kullanılan türler önde.
- Başlangıç zamanı varsayılan şimdi, düzenlenebilir.
- Süre zorunlu ve pozitif.
- Mesafe yürüyüş/koşu için görünür fakat zorunlu değil.
- Not kapalı/ikincil ayrıntıdır.

### Hata yolu

- Doğrulama hatası alanın altında, girilen değer korunarak gösterilir.
- Ağ hatasında form kapanmaz; yeniden deneme sunulur.
- Tekrarlanan gönderimde idempotency veya istemci kilidi çift kayıt riskini azaltır.

## 4. Haftalık planlama

1. Kullanıcı `Haftam` ekranını açar ve geçerli hafta görünür.
2. Bir gün seçer veya ilgili günün `Ekle` eylemine basar.
3. Kategori ve başlık girer; hedef/açıklama isteğe bağlıdır.
4. Madde gün kartında görünür.
5. Bugünün maddeleri otomatik olarak Bugün ekranına yansır.
6. Tamamlama her iki görünümde aynı durumu gösterir.

Geniş ekranda günler aynı bağlamda görülebilir; mobile'da yatay gün seçici + tek günlük liste tercih edilir.

## 5. Öğün oluşturma ve takip

1. Kullanıcı ayrı `Beslenme` sayfasında `Öğün ekle` der.
2. Modal bugünü varsayılan seçer; kullanıcı tarihi ve öğün adını girip devam eder.
3. Modal kapanır; sayfa gerçek API kataloğunu kartlarla gösterir. Kullanıcı arama yapabilir.
4. Yiyeceğin `+` eylemi gramaj ister; tahmini kalori anında ön izlenir. Seçim düzenlenebilir veya çıkarılabilir.
5. `Devam et` öğün özetini, yiyecekleri, toplam gramı ve kaloriyi gösterir.
6. `Öğünü kaydet` bütün kalemleri tek API transaction'ıyla yazar ve geçmişe döner.
7. Kullanıcı bugün, son 7 gün, bu ay veya özel tarih aralığıyla öğünlerini filtreler.

Hata halinde seçimler korunur; başarısız kayıt kaybolmuş gibi gösterilmez. Kalori kaynak katalogdan hesaplanan yaklaşık değerdir ve tıbbi öneri değildir.

## 6. Boşluktan geri dönüş

Kullanıcı birkaç gün kayıt girmediğinde:

- Kayıp seri, kırmızı uyarı veya ceza gösterilmez.
- Bugün için tek küçük öneri sunulur.
- Geçmiş günleri doldurma zorunluluğu yaratılmaz.
- `Bugün yeniden başla` gibi dil kullanılır.

## 7. Silme

- Silme eylemi destructive görsel roldedir ve açık nesne adı taşır.
- Onay yalnızca geri alınması zor işlemlerde istenir.
- Başarılı silme sonrası mümkünse kısa süreli geri al sunulur; backend soft delete zorunlu değildir.
- Hata olursa kayıt arayüzden kaybolmuş gibi gösterilmez.
