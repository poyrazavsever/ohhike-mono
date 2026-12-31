# @ohhike/design-tokens

Ohhike'ın web, landing ve React Native yüzeylerinde paylaşılan semantik tasarım değerleri.

- `src/tokens.json`: platform bağımsız light/dark renk, tipografi, spacing, radius, layout ve motion değerleri.
- `src/tokens.css`: web için semantik CSS custom properties.

Web kullanımı:

```css
@import "@ohhike/design-tokens/css";
```

Tema `<html data-theme="light">` veya `<html data-theme="dark">` ile çözülür. Bileşenler ham hex yerine `var(--primary)`, `var(--surface)` ve `var(--foreground)` gibi semantik rolleri tüketir.

Tasarım kararlarının kaynak belgeleri `Ohhike Obsidian Vault/20 Tasarım/` altındadır. Token değişikliği light/dark kontrast ve kritik bileşen durumlarının yeniden kontrolünü gerektirir.
