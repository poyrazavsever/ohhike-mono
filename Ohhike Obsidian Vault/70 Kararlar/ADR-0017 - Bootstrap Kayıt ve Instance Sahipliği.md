---
id: adr-0017-bootstrap-kayit-instance-sahipligi
baslik: ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği
tip: karar
durum: arsivlendi
alan: backend
guncellenme: 2026-12-31
ozet: Public kaydı ilk hesapla sınırlar ve sonraki kullanıcıları yalnızca instance sahibinin oluşturmasını kararlaştırır.
---

# ADR-0017 - Bootstrap Kayıt ve Instance Sahipliği

> Geçersiz kılındı — 2026-12-31: [[70 Kararlar/ADR-0019 - Kapalı ve Mobil Öncelikli Ürün|ADR-0019]].

## Bağlam

Ohhike tek kişi veya küçük, güvenilen bir grup için self-host edilir. Herkese açık kayıt endpoint'inin deploy sonrası açık kalması, instance adresini bilen herhangi birinin hesap oluşturmasına izin verir. Buna karşın aynı ev veya ekip instance'ında birbirinden izole birden fazla hesap gerekebilir.

## Karar

- `SIGN_UP_ENABLED` yalnızca temiz instance'ın bootstrap kaydına izin veren operasyon üst sınırıdır.
- Public `/api/auth/sign-up/email`, yapılandırma izin verse bile yalnızca `user` tablosu boşken çalışır. İlk başarılı kayıttan sonra aynı process içindeki eş zamanlı bootstrap istekleri de sıralanır ve kayıt kalıcı olarak kapanır.
- Instance sahibi, `created_at` ve kararlı `id` sırasında ilk Better Auth kullanıcısıdır. Bu sahiplik ayrı bir ayarla devredilmez; devir MVP kapsamı dışıdır.
- Yalnızca instance sahibi korumalı `GET/POST /api/v1/users` endpoint'lerini kullanabilir. Diğer oturumlar `403 USER_MANAGEMENT_FORBIDDEN` alır.
- Yeni hesap Better Auth'un aynı e-posta normalizasyonu ve parola hash akışıyla oluşturulur. Owner session'ı değişmez ve yeni kullanıcı adına session bırakılmaz.
- `/api/v1/me`, istemcinin yönetim arayüzünü doğru gösterebilmesi için `capabilities.manageUsers` taşır. Yetki kararı yine backend'de tekrar doğrulanır.
- Her kullanıcının domain kayıtları mevcut `userId` sahiplik sorgularıyla ayrı kalır.

## Sonuçlar

- Temiz instance ilk kayda kadar kurulabilir; ilk kayıttan sonra public signup linki ve endpoint'i kapanır.
- Owner Ayarlar → Kullanıcılar sayfasından hesap oluşturur; oluşturulan kişi normal giriş ekranını kullanır.
- Veritabanını elle temizlemeden public kayıt yeniden açılmaz. `SIGN_UP_ENABLED=true` mevcut kullanıcı varken bu korumayı aşmaz.
- Owner silme, rol devri, parola sıfırlama ve davet bağlantısı ayrı karar ve tehdit modeli gerektirir.

## Alternatifler

- Deploy sonrası operatörün env değiştirerek kaydı kapatması: insan hatasına açıktır ve ilk restart'a kadar açık pencere bırakır.
- Bütün oturum açmış kullanıcılara hesap oluşturma yetkisi vermek: yetki büyümesini kontrolsüz hale getirir.
- Tam rol tablosu ve davet sistemi: daha esnektir fakat MVP için migration, e-posta teslimi ve rol yönetimi maliyetini gereksiz büyütür.

## İlişkili kaynaklar

- [[70 Kararlar/ADR-0010 - Better Auth Oturum ve Cookie Topolojisi|ADR-0010]]
- [[30 Sistem/Güvenlik ve Gizlilik Modeli|Güvenlik ve Gizlilik Modeli]]
- [[40 Durum/Backend Durumu|Backend Durumu]]
- [[40 Durum/Web App Durumu|Web App Durumu]]
