---
id: adr-0006-web-runtime
baslik: ADR-0006 - Web Runtime ve İstemci Mimarisi
tip: karar
durum: aktif
alan: web
guncellenme: 2026-08-11
ozet: Web uygulamasının Vite, React Router, TanStack Query, React Hook Form ve Zod temelli istemci mimarisini kaydeder.
---

# ADR-0006 - Web Runtime ve İstemci Mimarisi

## Durum

Kabul edildi — 2026-08-11

## Bağlam

Ohhike web istemcisi self-host kurulumunda API ile aynı dağıtımın statik yüzeyi olabilmeli; dashboard route'ları, oturum koruması ve gerçek server state'i yönetmelidir. MVP'de SSR veya içerik ağırlıklı sayfa üretimi gerekmiyor. Mock servis kullanılmayacağı için istemci veri katmanı gerçek HTTP contract'larını ayrıştırmalı ve UI state'lerini server state'inden ayırmalıdır.

## Karar

- Runtime React 19 ve TypeScript 6; build/dev aracı Vite 8'dir.
- Route ağacı React Router'ın nested declarative route modeliyle `app/router.tsx` içinde tutulur.
- Klasör yönü `app → pages → features → entities → shared` şeklindedir. Bir katman yalnız kendisiyle aynı veya daha genel katmanı tüketir; ürün feature'ı `app` içine taşınmaz.
- Server state için TanStack Query kullanılacaktır. Faz 1'de gerçek endpoint olmadığı için query/provider kuruludur fakat domain query'si yoktur.
- Form state'i React Hook Form, runtime giriş/çıkış doğrulaması Zod ile yönetilir. API şemalarının kaynağı `@ohhike/contracts` olur.
- CSS yaklaşımı framework bağımsız düz CSS ve `@ohhike/design-tokens` semantik değişkenleridir. Ortak web primitive'leri `@ohhike/ui` içindedir.
- Component testleri Vitest, Testing Library ve jsdom ile çalışır. Network happy path'i stub'lanmaz; ileriki integration/E2E testleri gerçek Express ve geçici SQLite kullanır.
- Tarayıcıya açık environment değerleri yalnız `VITE_` prefix'iyle tanımlanır. Secret ve DB path hiçbir zaman web bundle'ına girmez.

## Sonuçlar

- Web statik asset olarak üretilebilir ve self-host topolojisine uygundur.
- Router, query cache ve form state sorumlulukları ayrıdır.
- Faz 1 kabuğu API yokken çalışır ama başarılı ürün verisi taklit etmez.
- SSR ihtiyacı doğarsa ayrı bir karar ve migration gerekir.
- Browser uyumluluk hedefi güncel Chromium, Firefox ve Safari'nin desteklenen kararlı sürümleridir; eski tarayıcı polyfill'i MVP kapsamında değildir.

## Alternatifler

- Next.js/Remix: SSR ve server function avantajı sağlar; ayrı Express API ve self-host basitliği için gereksiz runtime yükü oluşturur.
- Router olmadan manuel state: başlangıçta küçük görünür fakat auth guard ve deep-link davranışını kırılgan yapar.
- Fetch state'ini componentlerde tutmak: cache, invalidation ve ortak hata politikasını tekrarlar.
- Tailwind tabanlı stil: uygulanabilir olsa da mevcut semantik token ve sade CSS sınırı için ek araç katmanı gerekmez.

## İlişkili kaynaklar

- [[20 Tasarım/Design System - Genel Bakış|Design System - Genel Bakış]]
- [[60 Planlar/Plan - Web ve API Paralel Geliştirme|Plan - Web ve API Paralel Geliştirme]]
- [[70 Kararlar/ADR-0005 - Semantik Tema ve Token Stratejisi|ADR-0005]]
