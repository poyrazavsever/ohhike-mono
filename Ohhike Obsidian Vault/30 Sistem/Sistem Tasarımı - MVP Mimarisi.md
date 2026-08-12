---
id: sistem-mvp-mimarisi
baslik: Sistem Tasarımı - MVP Mimarisi
tip: sistem
durum: planlandi
alan: sistem
guncellenme: 2026-08-11
ozet: Ohhike MVP'nin container, modül, veri, istek ve dağıtım mimarisini ayrıntılı biçimde tanımlar.
---

# Sistem Tasarımı - MVP Mimarisi

## 1. Amaç ve kapsam

Bu tasarım [[10 Ürün/PRD - Ohhike MVP|PRD - Ohhike MVP]] gereksinimlerini küçük self-host kurulumlarında karşılayacak başlangıç mimarisidir. Uygulanmış durumu değil, implementasyon sözleşmesini anlatır. Çalışan gerçeklik için ilgili `40 Durum/` notu okunur.

## 2. Mimari hedefler

Öncelik sırasıyla:

1. **Veri sahipliği:** instance sahibi veri dosyasını, secrets'ı ve yedeği kontrol eder.
2. **Basit operasyon:** MVP tek API process, tek SQLite dosyası ve statik web çıktısıyla çalışabilir.
3. **Doğru yetkilendirme:** bütün kullanıcı verisi sunucuda sahiplik kontrolünden geçer.
4. **Hızlı ürün geliştirme:** istemciler doğrulanmış sözleşme paylaşır, domain tek yerde uygulanır.
5. **Gözlenebilir hata:** health, yapılandırılmış log ve migration durumu operatöre yeterli sinyal verir.
6. **Evrilebilir sınırlar:** modüller nettir; ancak erken mikroservis maliyeti yoktur.

## 3. Sistem bağlamı

```mermaid
flowchart TB
  subgraph Device[Kullanıcının cihazı]
    Browser[Web tarayıcı]
    Phone[React Native uygulama]
  end

  subgraph Instance[Self-host Ohhike instance]
    Proxy[Opsiyonel reverse proxy / TLS]
    WebStatic[Web App statik çıktısı]
    Api[Node.js Express API]
    Db[(Kalıcı SQLite volume)]
    Media[(Gelecekte dosya volume)]
    Proxy --> WebStatic
    Proxy --> Api
    Api --> Db
    Api -. MVP'de kullanılmaz .-> Media
  end

  Browser --> Proxy
  Phone --> Proxy
  Operator[Instance sahibi] --> Instance
```

Landing ayrı statik dağıtılabilir ve instance'ın çalışma süresine bağlı değildir.

## 4. Container görünümü

### Landing

- Statik üretime uygun React uygulaması.
- API erişimi gerektirmez.
- Dokümantasyon ve kaynak kod bağlantıları build-time yapılandırılabilir.

### Web App

- React istemci; runtime'da aynı-origin `/api` veya açıkça verilen API base URL kullanır.
- Remote server state'i cache/query katmanında, geçici form/UI state'i yerel tutulur.
- Yetki kararı vermez; yalnızca sunucu yanıtına göre yüzey sunar.

### Mobile App

- Instance URL kullanıcı tarafından seçilebilir.
- URL, uyumluluk ve health kontrolü auth'tan önce yapılır.
- Session secret güvenli cihaz saklama alanında tutulur; düz AsyncStorage uygun değildir.
- Offline-first MVP hedefi değildir. Ağ hatasında girilmiş form değeri korunur ve açık yeniden deneme sağlanır.

### API

- Tek Node.js process içinde Express router + application service + repository katmanları.
- Better Auth aynı process ve aynı SQLite bağlantı alanını kullanır.
- Bütün mutation'lar şema doğrulaması, auth context ve sahiplik kontrolünden geçer.
- Uzun CPU işi, job queue veya WebSocket MVP kapsamında yoktur.

### SQLite

- WAL modu aday varsayılandır; gerçek driver/migration denemesinde doğrulanır.
- Foreign key zorunlu açılır.
- Yoğun transaction kısa tutulur; dış ağ çağrısı transaction içinde yapılmaz.
- Tek API process yazarı kabul edilir. Birden fazla replica aynı dosyaya yazmaz.

## 5. API iç katmanları

```text
HTTP route
  → request schema / normalization
  → auth context
  → application service
  → domain rule
  → repository / transaction
  → response mapper
  → contract response
```

### Kurallar

- Route, SQL veya geniş iş kuralı içermez.
- Service, framework request/response nesnesine bağımlı olmaz.
- Repository, kullanıcı sahipliği filtresini atlamayı kolaylaştıran genel `findById` API'si sunmaz; kullanıcı verisinde `findOwnedById(userId, id)` gibi açık erişim kullanılır.
- Database row biçimi doğrudan istemci sözleşmesi değildir.
- Domain hataları merkezî HTTP hata eşleyicisiyle kararlı error code'a dönüşür.

## 6. Modül sınırları

| Modül | Sahip olduğu veri | Sağladığı işlemler |
| --- | --- | --- |
| Identity | Better Auth tabloları, auth adaptörü | Session doğrulama, kullanıcı context'i. |
| Activities | `activities` | CRUD, gün/tarih sorgusu, süre/mesafe kuralı. |
| Nutrition | `nutrition_entries` | CRUD, gün sorgusu, kalori toplamı. |
| Planning | `weekly_plans`, `plan_items` | Haftayı getir, madde CRUD/taşı/tamamla. |
| Preferences | `user_preferences` | Saat dilimi, tema, ölçü birimi. |
| System | Kalıcı domain verisi yok | Liveness, readiness, sürüm/uyumluluk. |

Bir modül diğer modülün tablosunu route katmanından sorgulamaz. Birleşik Bugün görünümü application-level query service ile sahip repository'lerden veri alabilir.

Faz 6 uygulama notu: `/api/v1/today` ayrı Today router'ında Activities, Planning ve Nutrition servislerini birleştirir. Domain router'ları birbirinin tablosuna erişmez ve yinelenen Today route'u tanımlamaz. Kaynak: [[70 Kararlar/ADR-0013 - Beslenme Eksik Veri ve Today Bileşim Semantiği|ADR-0013]].

## 7. Kritik okuma akışı — Bugün

```mermaid
sequenceDiagram
  participant C as Web/Mobile
  participant A as Express API
  participant S as Session/Auth
  participant T as Today Query Service
  participant D as SQLite

  C->>A: GET /api/v1/today?date=YYYY-MM-DD
  A->>S: Session doğrula
  S-->>A: userId
  A->>T: getToday(userId, date, timezone)
  T->>D: aktiviteler + beslenme + plan maddeleri
  D-->>T: sahiplenilmiş kayıtlar
  T-->>A: TodayView
  A-->>C: 200 contract response
```

Sunucu kullanıcı saat dilimini tercihten alır. İstemcinin gönderdiği tarih yalnızca hedef yerel günü seçer; sahiplik veya timezone doğruluğu istemciye bırakılmaz.

## 8. Kritik yazma akışı — Aktivite

```mermaid
sequenceDiagram
  participant C as İstemci
  participant A as Route
  participant V as Contract validator
  participant S as Activity service
  participant R as Repository

  C->>A: POST /api/v1/activities
  A->>V: body doğrula
  V-->>A: normalize input
  A->>S: create(userId, input)
  S->>S: domain kuralları
  S->>R: transaction insert
  R-->>S: activity
  S-->>A: DTO
  A-->>C: 201 + activity
```

Çift gönderim riski için mutation sırasında buton kilidi zorunludur; retry/idempotency anahtarı ilk ağ testinden sonra P0'a yükseltilebilir.

## 9. Kimlik ve oturum

- Better Auth kullanıcı, hesap ve session yaşam döngüsünün kaynağıdır.
- Web için HTTP-only, secure ve uygun SameSite cookie tercih edilir.
- Mobile auth taşıma yöntemi Better Auth'ın desteklediği istemci modeliyle spike sırasında doğrulanır; token uydurulmaz.
- CORS yalnızca yapılandırılmış origin listesine izin verir; wildcard + credentials kullanılmaz.
- CSRF politikası cookie ve origin topolojisiyle birlikte test edilir.
- Instance ilk kullanıcı/registration politikası açık ürün kararıdır.

## 10. Tarih, saat ve ölçü

- Kalıcı event zamanları UTC ISO veya epoch biçiminde tek standartta saklanır.
- Kullanıcı saat dilimi IANA adı olarak saklanır; yalnızca numeric offset yeterli değildir.
- Haftanın başlangıcı MVP'de Pazartesi olarak ürün sözleşmesidir.
- Mesafe canonical olarak metre saklanır; km/mil yalnızca giriş/gösterim dönüşümüdür.
- Süre canonical olarak tam saniye veya dakika tutulur; seçim migration öncesi sabitlenir.
- Günlük kayıtların yerel gün anahtarı sorgu sırasında timezone ile hesaplanır; DST testleri eklenir.

## 11. Sözleşme ve sürümleme

- Dış HTTP yolu `/api/v1` ile başlar.
- Request ve response runtime şemayla doğrulanır.
- Kimlikler opaque string olarak taşınır.
- Tarihler açık biçim ve timezone semantiğiyle belgelenir.
- Breaking değişiklik yeni major API yolu veya kontrollü uyumluluk dönemi gerektirir.
- `/health` liveness; `/ready` database/migration readiness amacı taşır.
- Mobile bağlantı ekranı API uyumluluk bilgisini sistem endpoint'inden okuyabilir.

Detay: [[30 Sistem/API Tasarım Sözleşmesi|API Tasarım Sözleşmesi]].

## 12. Veri bütünlüğü ve migration

- Migration'lar sıralı, repoda izlenen ve startup'ta kontrol edilen dosyalardır.
- Üretimde otomatik migration davranışı açık env/komut sözleşmesine bağlanır; sessiz destructive migration yapılmaz.
- Her migration öncesi yedek önerilir; destructive schema değişiklikleri ayrı release notu ister.
- Foreign key ve check constraint mümkün olan bütün domain kurallarında kullanılır.
- Çoklu tablo mutation'ları transaction içinde atomiktir.

Detay: [[30 Sistem/Veri Modeli Taslağı|Veri Modeli Taslağı]].

## 13. Hata modeli

Örnek kararlı yanıt:

```json
{
  "error": {
    "code": "ACTIVITY_INVALID_DURATION",
    "message": "Aktivite süresi geçerli değil.",
    "fieldErrors": { "durationMinutes": "Pozitif bir süre girin." },
    "requestId": "opaque-id"
  }
}
```

- `code` istemci davranışı için kararlıdır, `message` yerelleştirilebilir.
- Stack trace, SQL ve secret response'a girmez.
- 401 oturum yok/bitmiş, 403 izin yok, 404 sahip olunmayan nesneyi gizlemek için kullanılabilir, 409 conflict, 422 domain/alan hatası.

## 14. Gözlemlenebilirlik

MVP minimumu:

- JSON veya yapılandırılmış text log.
- Her request için request ID, method, route pattern, status ve süre.
- Başlangıçta uygulama sürümü, migration sürümü ve güvenli config özeti.
- Health/readiness sinyali.
- Token, cookie, parola, form notu, tam request body ve beslenme içeriği loglanmaz.
- Merkezi telemetry zorunlu değildir; instance sahibi logları kontrol eder.

## 15. Performans ve limitler

- Temel liste endpoint'leri sayfalı veya açık tarih aralıklı olmalıdır.
- `today` ve `week` sorguları kullanıcı + tarih index'lerinden yararlanır.
- API body boyutu ve rate limit güvenli varsayılana bağlanır.
- SQLite busy timeout ve checkpoint davranışı yük testinde doğrulanır.
- Hedef küçük instance'tır; replica ve dağıtık cache yoktur.

## 16. Dağıtım topolojisi

Önerilen MVP:

```text
reverse proxy (TLS)
  ├── /          → web static
  └── /api/*     → api:3001

api container
  └── /data/ohhike.sqlite → persistent volume
```

Mobile aynı HTTPS origin'in API yoluna bağlanır. Ayrıntı [[30 Sistem/Self-host Operasyon Tasarımı|Self-host Operasyon Tasarımı]] notundadır.

## 17. Test stratejisi

- Domain kuralları için hızlı unit test.
- Repository için gerçek geçici SQLite ile integration test.
- Auth ve sahiplik için HTTP integration test.
- Contracts için server/consumer uyumluluk testi.
- Web/mobile kritik P0 akışları için az sayıda E2E smoke.
- Migration forward ve temiz DB testi.
- Backup/restore operasyon testi.

## 18. Evrim tetikleyicileri

Şunlar ölçülmeden mimari dağıtılmaz:

- SQLite yazma beklemesi kullanıcı hatasına dönüşüyorsa PostgreSQL değerlendirilir.
- CPU/uzun iş request süresini bozuyorsa job worker eklenir.
- Tek process availability hedefini karşılamıyorsa deployment ve DB yeniden tasarlanır.
- Domain modülleri bağımsız ölçek veya ekip sahipliği gerektiriyorsa servis ayrımı düşünülür.

Mikroservis başlangıç hedefi değildir.

## 19. Açık teknik kararlar

- React web/landing framework ve router.
- Expo veya bare React Native.
- Runtime schema kütüphanesi ve contract üretim yaklaşımı.
- SQLite migration/query katmanı.
- Mobile Better Auth session adaptasyonu.
- Container içinde migration'ın startup veya ayrı command olarak çalışma biçimi.

Her seçim ilgili uygulama bootstrap'ından önce spike + ADR ile kapanır.
