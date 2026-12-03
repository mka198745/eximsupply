# DS-008 — Iconography

> **Version:** 1.0.0

---

## 1. Icon System

### Primary Icon Set: Phosphor Icons
- **URL:** https://phosphoricons.com
- **License:** MIT (fully open-source)
- **Style:** Clean, consistent, 6 weights (we use Regular + Fill)
- **Format:** SVG (inline or sprite)
- **Count:** 1,300+ icons covering all needs

### Why Phosphor?
- Open-source (no licensing costs)
- Consistent 24×24px grid
- RTL-aware variants available
- Tree-shakeable in JS bundles
- Works with React (`@phosphor-icons/react`) and vanilla SVG

## 2. Icon Sizes

| Size Name | Dimensions | Usage |
|-----------|-----------|-------|
| `xs` | 12×12px | Tight inline (badges, tags) |
| `sm` | 16×16px | Inline with body text |
| `md` | 24×24px | **Default** — UI elements, buttons |
| `lg` | 32×32px | Card icons, feature lists |
| `xl` | 48×48px | Hero icons, service cards |
| `2xl` | 64×64px | Feature showcases |
| `3xl` | 96×96px | Empty states, illustrations |

## 3. Service Icons (Phase 1)

| Service | Phosphor Icon | Alternative |
|---------|--------------|-------------|
| Procurement Management | `Handshake` | `ClipboardText` |
| Supplier Verification | `ShieldCheck` | `Certificate` |
| Factory Audit | `Buildings` | `Factory` (custom) |
| Quality Inspection | `CheckSquareOffset` | `MagnifyingGlass` |
| Loading Supervision | `Package` | `Truck` |
| Cargo Insurance | `Umbrella` | `ShieldPlus` |
| Logistics Management | `Truck` | `GlobeHemisphereEast` |
| Customs Operations | `Scroll` | `Article` |
| Warehouse Management | `Warehouse` | `Building` |
| End-to-End SCM | `ArrowsLeftRight` | `Graph` |

## 4. Icon Usage

### 4.1 Inline SVG (Recommended)
```html
<!-- Static: inline SVG -->
<svg class="icon icon--md" viewBox="0 0 24 24" fill="none" aria-hidden="true">
  <path d="..." fill="currentColor"/>
</svg>

<!-- With visible label -->
<button class="icon-button" aria-label="Search">
  <svg aria-hidden="true">...</svg>
  <span>Search</span>
</button>

<!-- Decorative (always aria-hidden) -->
<svg aria-hidden="true">...</svg>
```

### 4.2 React Component
```tsx
import { Truck, ShieldCheck, Globe } from '@phosphor-icons/react';

<ServiceCard
  title="Logistics Management"
  icon={<Truck size={32} weight="regular" />}
/>

<Button>
  <ShieldCheck size={24} />
  Verify Supplier
</Button>
```

### 4.3 PHP Helper
```php
function eximera_get_icon( string $name, string $size = 'md', array $attrs = [] ): string {
    $sizes = [
        'sm' => 16, 'md' => 24, 'lg' => 32, 'xl' => 48
    ];
    $pixels = $sizes[ $size ] ?? 24;
    $class = $attrs['class'] ?? '';
    $aria_hidden = $attrs['decorative'] ?? true ? 'true' : 'false';
    
    $icon_path = get_template_directory() . "/assets/icons/{$name}.svg";
    
    if ( ! file_exists( $icon_path ) ) {
        return '';
    }
    
    $svg = file_get_contents( $icon_path );
    $svg = str_replace( '<svg', "<svg class=\"icon icon--{$size} {$class}\" width=\"{$pixels}\" height=\"{$pixels}\" aria-hidden=\"{$aria_hidden}\"", $svg );
    
    return $svg;
}
```

## 5. Icon States

Interactive icons must handle:
```
Default → Hover → Focus → Active → Disabled
```

```css
.icon-button {
  color: var(--color-neutral-600);
  transition: color 150ms;
}
.icon-button:hover {
  color: var(--color-primary-600);
}
.icon-button:focus-visible {
  outline: 2px solid var(--color-primary-600);
  outline-offset: 2px;
}
.icon-button:active {
  color: var(--color-primary-800);
}
.icon-button:disabled {
  color: var(--color-neutral-300);
  cursor: not-allowed;
}
```

## 6. Custom Icons

For supply chain domain-specific icons (not in Phosphor):
- Design on 24×24px grid
- 2px stroke weight (matching Phosphor Regular)
- Export as SVG with `currentColor` for fill/stroke
- Store in theme `assets/icons/custom/`

## 7. Social Media Icons

| Platform | Icon | Usage |
|----------|------|-------|
| LinkedIn | `LinkedinLogo` | Professional network |
| Twitter/X | `XLogo` | Social media |
| YouTube | `YoutubeLogo` | Video content |
| Email | `Envelope` | Contact |

## 8. Accessibility Rules for Icons

- ✅ **Decorative icons**: `aria-hidden="true"`
- ✅ **Standalone icons** (no text): Must have `aria-label` or visible text via `.sr-only`
- ✅ **Icon + text buttons**: Icon is `aria-hidden="true"`, text provides the label
- ❌ Never use icons as the sole interactive element without a label
- ❌ Never use `aria-hidden` on focusable elements
