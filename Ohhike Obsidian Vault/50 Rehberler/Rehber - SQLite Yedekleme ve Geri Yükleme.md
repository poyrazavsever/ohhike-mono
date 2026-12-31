---
id: rehber-sqlite-yedekleme-geri-yukleme
baslik: Rehber - SQLite Yedekleme ve Geri Yükleme
tip: rehber
durum: aktif
alan: backend
guncellenme: 2026-12-31
ozet: Ohhike SQLite migration, tutarlı backup, temiz hedefe restore ve doğrulama komutlarını açıklar.
---

# Rehber - SQLite Yedekleme ve Geri Yükleme

## Ön koşul

- `DATABASE_PATH` doğru kalıcı volume içindeki dosyayı göstermelidir.
- Upgrade ve restore öncesinde yedek için yeterli disk alanı bulunmalıdır.
- Yedek dosyası kullanıcı e-postası ve sağlık kayıtlarını içerir; public klasöre konmaz.

## Migration

Temiz kurulumda veya yeni uygulama sürümüne geçerken API başlamadan önce:

```bash
pnpm install --frozen-lockfile
pnpm db:migrate
```

Ardından API başlatılır ve readiness kontrol edilir:

```bash
pnpm start
curl -fsS http://127.0.0.1:3001/api/v1/system/ready
```

`checks.migrations` değeri `applied`, `schemaVersion` ile `expectedSchemaVersion` eşit olmalıdır. `pending` migration gerektirir; `incompatible`, uygulamadan daha yeni bir DB ile yanlış sürümün çalıştırıldığını gösterir.

## Yedek alma

Varsayılan hedef, DB'nin yanındaki `backups/` klasörüdür:

```bash
pnpm db:backup
```

Hedef açıkça verilebilir:

```bash
pnpm db:backup /secure/backups/ohhike-before-upgrade.sqlite
```

Komut ancak SQLite online backup tamamlanıp `integrity_check` geçince başarılı olur. Yedeğin yanında `.metadata.json` dosyası oluşur. Bu iki dosya birlikte uzak ve tercihen şifreli depoya kopyalanır.

## Geri yükleme

1. API'yi durdur; restore sırasında yazma kabul etme.
2. Mevcut data volume'u silme veya ezme.
3. Yedeği var olmayan temiz bir hedefe doğrula ve kopyala:

```bash
pnpm db:restore /secure/backups/ohhike-before-upgrade.sqlite /data/ohhike-restored.sqlite
```

4. `DATABASE_PATH=/data/ohhike-restored.sqlite` olarak API'yi başlat.
5. `/ready`, giriş, Bugün, Haftam ve beslenme kayıtlarını kontrol et.

Komut mevcut hedefi ezmez ve uygulamayla aynı şema sürümünde olmayan yedeği reddeder. In-place restore gerekiyorsa eski dosya önce kurtarılabilir bir adla operatör tarafından taşınır; araç bunu otomatik yapmaz.

## Release sırası

```text
release notu → backup → API durdur → yeni kod/image → db:migrate
  → API başlat → readiness → auth/activity/plan/nutrition smoke
```

Otomatik test kanıtı `src-backend/src/db/operations.integration.test.ts` ve `tests/integration/release-flow.integration.test.ts` dosyalarındadır.

Karar kaynağı: [[70 Kararlar/ADR-0014 - SQLite Migration Yedekleme ve Geri Yükleme Politikası|ADR-0014]].

