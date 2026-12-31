---
id: durum-web-app
baslik: Web App Durumu
tip: durum
durum: aktif
alan: web
guncellenme: 2026-12-31
ozet: Gerçek servisli MVP web çekirdeği, hesap tercihleri, bağlantı state'leri ve release hardening durumunu tutar.
---

# Web App Durumu

## Çalışan durum

- Workspace: `src-mobile/apps/web`
- Vite 8, React 19 ve TypeScript 6 runtime'ı tek komutla çalışıyor ve production build üretiyor.
- React Router route'ları: Bugün, Haftam, Kayıtlar, Beslenme, Ayarlar, login, signup ve 404.
- 240px desktop sidebar, sticky header, dar ekranda Radix Sheet navigasyonu ve içerik slot'u çalışıyor.
- Header yalnız aktif sayfa başlığını gösteriyor; başlık ve tema eylemi ana içerikle aynı `content-lg` container ve yatay padding düzenini kullanıyor.
- Desktop sidebar, mobil menü ve auth marka alanı light temada `logoWtext-web.png`, dark temada `logoWtextWhite-web.png` türevini kullanıyor; logo üzerinde renk filtresi uygulanmıyor ve kaynak görseller korunuyor.
- First-paint `system/light/dark` tema tercihi localStorage ile korunuyor; Manrope ve semantik design token CSS'i yükleniyor.
- Tarayıcı yüzeyi panda favicon, Apple touch icon ve installable app manifest'ini sunuyor; title, açıklama ve paylaşım metadata'sı ürün dilini taşıyor. Korumalı Web App alanı arama motorlarına `noindex` olarak açıkça işaretleniyor ve tarayıcı tema rengi first-paint temasıyla eşleşiyor.
- `@ohhike/ui` altında Button/IconButton, Field/Input/Textarea/Select, Card/Section/Badge/Alert/EmptyState/Skeleton ve Dialog/Sheet primitive'leri var.
- Global error boundary ve route error/404 yüzeyleri mevcut.
- Vitest + Testing Library'de shell, route, tema, field ilişkileri, alert ve dialog davranışını kapsayan 8 test geçiyor.
- TanStack Query, React Hook Form ve Zod bağımlılıkları seçildi; gerçek endpoint olmadığı için domain query/form kullanılmıyor.
- Ortak API client base URL, 5 saniye timeout/abort, credential, HTTP hata eşleme ve Zod response parse davranışını tek yerde uyguluyor.
- `SystemStatus` gerçek health/ready/compatibility endpoint'lerini okuyup API kapalı, hazır değil, uyumsuz ve hazır durumlarını ayrı gösteriyor.
- Vite local proxy `/api` isteklerini API'nin `3001` portuna iletiyor; production varsayılanı aynı-origin `/api/v1`.
- Header ve ana içerik aynı container düzeninde; geniş ekran üst sınırı responsive padding korunarak 1536px'e çıkarıldı.
- Login ve signup formları React Hook Form + Zod ile alan, loading ve servis hata state'lerini taşıyor; işlemler doğrudan gerçek Better Auth endpoint'lerine gidiyor.
- Signup ekranı gerçek `/api/v1/auth/policy` sonucu gelmeden formu açmıyor; instance kaydı kapalıysa bunu ayrı state olarak gösteriyor.
- Login ekranı kayıt kapalıysa hesap oluşturma bağlantısını göstermiyor.
- Session provider gerçek `/api/v1/me` contract'ını okuyor. Protected route session bilinmeden shell'i render etmiyor; anonymous kullanıcıyı geldiği yolu koruyarak login'e gönderiyor.
- Sidebar altındaki hesap alanı ayrı `Hesap` metni yerine gerçek kullanıcı adı/e-postasını ayarlar bağlantısı olarak gösteriyor; logout soft kırmızı destructive aksiyon olarak çalışıyor.
- Login ve signup ekranlarındaki `Self-hosted hesap` badge'i kaldırıldı; form odağı doğrudan başlık ve alanlarda.
- `Bugün` route'u gerçek `/api/v1/today` contract'ına bağlandı; tarih seçici, summary kartları, gerçek boş/liste/loading/error state'leri ve activity create/edit/delete akışı var.
- `Kayıtlar` route'u son 30 günü gerçek `/api/v1/activities?from&to` endpoint'inden okuyor; aynı activity card, edit ve delete davranışını kullanıyor.
- Activity formu React Hook Form + Zod ile tür, custom ad, yerel tarih-saat, süre, mesafe ve not alanlarını doğruluyor; başarılı kayıt, update ve delete gerçek API mutation'ı sonrası activity query cache'ini invalid ediyor.
- `Haftam` route'u gerçek `/api/v1/weeks/:weekStart` endpoint'ine bağlandı; Pazartesi weekStart, 7 günlük grid, gerçek boş state, plan item create/edit/delete, complete/reopen ve günler arası move çalışıyor.
- Dar ekranda hafta grid'i tek kolona düşüyor; move için drag yerine erişilebilir gün seçici kullanılıyor.
- `Bugün` route'u Today v2 `planItems` alanını gösteriyor; plan completion Haftam ve Bugün arasında aynı gerçek mutation/cache invalidation zinciriyle güncelleniyor.
- Beslenme detay akışı Bugün'den ayrı `/nutrition` route'una taşındı; sidebar `Beslenme` navigasyonunu gösteriyor.
- Yeni öğün modalı bugünü varsayılan seçiyor; ad/tarih sonrası modal kapanıp gerçek API kataloğu kart ve aramayla gösteriliyor.
- Yiyecek `+` akışı gramaj ister; seçim düzenlenebilir/çıkarılabilir, istemci kalori ön izlemesi yapar ve son modal yiyecek/toplam gram/toplam kaloriyi kayıt öncesi gösterir.
- Kayıt sonrası gerçek öğün geçmişi bugün, son 7 gün, bu ay veya özel tarih aralığıyla filtrelenir; öğün kartı snapshot yiyecekleri ve sahiplik korumalı onaylı silmeyi gösterir.
- Ortak Button içerik katmanı ikon ve metni aynı flex ekseninde ortalıyor; sidebar navigasyon satırları aynı dikey hizayı kullanıyor.
- Global main content üst boşluğu header sonrasında 24px'e indirildi; responsive yatay container padding'i korunuyor.
- Bugün gün ve Haftam hafta picker'ları görsel label taşımıyor, erişilebilir adları `aria-label` ile korunuyor.
- Haftam gün kolonları gün adı + kısa tarih hiyerarşisi, yalnız ikonlu erişilebilir ekleme aksiyonu ve `7 → 2 → 1` responsive kolon düzeni kullanıyor.
- Ayarlar route'u gerçek profil bilgisi, `system/light/dark` tema ve runtime destekli IANA timezone seçimini gösteriyor; kayıt doğrudan korumalı `PATCH /api/v1/me/preferences` endpoint'ine gider.
- Operatör hesabı Ayarlar'da kullanıcı yönetimi kartını ve `/settings/users` sayfasını görür; sayfa gerçek kullanıcı listesini okur ve ad/e-posta/parola ile yeni hesap oluşturur. Diğer hesaplar bu yüzeye yönlendirilemez.
- Sunucu preference'ı oturum açılınca local first-paint tema katmanıyla senkron olur; kayıt hatasında local tema geri alınır.
- Offline banner'ı bağlantı durumunu açık taşır, tekrar online olduğunda query'leri yeniler; ortak query retry yalnız network/timeout ve 5xx hatalarında sınırlı çalışır.
- `AUTH_REQUIRED` 401 global session-expired olayına dönüşür ve korunan session cache'i temizlenir.
- Domain ve ayarlar route'ları `React.lazy` ile ayrıldı; vendor chunk'ları ayrıştırıldı. Production build'de ana app chunk'ı 38.62 kB, React vendor 340.49 kB ve ayarlar route'u 3.11 kB minified ölçüldü.
- Web light/dark logoları 2.3 MB kaynaklar yerine yaklaşık 149/147 kB türevleri kullanır; error maskotu 215 kB türeve indirildi.
- Ayarlar formundaki tema ve saat dilimi alanları değişken yardım metninden etkilenmeden aynı üst çizgide hizalanır.
- Production Web image'ı unprivileged nginx ile non-root çalışır; statik asset cache'i, SPA fallback ve temel güvenlik header'ları tanımlıdır.
- `/api/` istekleri internal Compose ağındaki API'ye aynı origin üzerinden proxy edilir; API host portu açılmaz. Web healthcheck `/healthz` endpoint'ini kullanır.

## Kabul durumu

- Web 20 testi form alan/validation, kullanıcı oluşturma formu, settings timezone, activity, planning ve nutrition dönüşümleri, protected loading kapısı ve mevcut UI davranışlarını kapsıyor.
- 6 gerçek Express + geçici SQLite integration testi auth, preference, activity, planning, nutrition, Today v3 ve API restart kalıcılığında geçiyor.
- Gerçek Compose smoke'u Web gateway üzerinden signup, session ve activity yazımını doğruluyor; network mock'u kullanılmıyor.
- Bu çalışma ortamında bağlı tarayıcı bulunmadığından 320/768/1024/1440 responsive görsel turu, gerçek tarayıcı focus trap ve konsol kontrolü açık manuel kabul maddesidir.
- Başarılı activity, planning ve nutrition verisi hiçbir yerde mock edilmez; Bugün, Haftam ve Kayıtlar yalnız gerçek endpoint response'u ile doludur.

## Veri politikası

- Mock server, sahte response ve ürün ekranını dolduran sabit JSON kullanılmaz.
- Feature UI yalnız ilgili gerçek endpoint çalıştıktan sonra veri göstermeye başlar.
- Test verisi gerçek Express app ve geçici/yerel SQLite üzerinden oluşturulur.

## Sıradaki

Web yardımcı yüzeydir; sıradaki ürün işi mobil uygulamadır ([[60 Planlar/Plan - Kapalı Mobil Ürüne Geçiş|Plan - Kapalı Mobil Ürüne Geçiş]]).

Karar kaynakları: [[70 Kararlar/ADR-0006 - Web Runtime ve İstemci Mimarisi|ADR-0006]], [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010]], [[70 Kararlar/ADR-0011 - Aktivite Zaman ve Sahiplik Semantiği|ADR-0011]], [[70 Kararlar/ADR-0012 - Haftalık Plan Local Date Semantiği|ADR-0012]], [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013]], [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014]], [[70 Kararlar/ADR-0015 - Besin Kataloğu ve Öğün Snapshot Modeli|ADR-0015]], [[70 Kararlar/ADR-0016 - OCI ve Docker Compose Dağıtım Topolojisi|ADR-0016]], [[70 Kararlar/ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği|ADR-0017]].
