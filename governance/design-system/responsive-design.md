# DS-006 — Responsive Design

> **Version:** 1.0.0

---

## 1. Mobile-First Strategy

ALL styles start mobile-first. Larger screens layer on top.

```css
/* ✅ Mobile-first (correct) */
.element {
  display: block;          /* Mobile: stacked */
}

@screen md {
  .element {
    display: flex;         /* Tablet+: side by side */
  }
}

/* ❌ Desktop-first (incorrect) */
.element {
  display: flex;
}
@media (max-width: 768px) {
  .element {
    display: block;
  }
}
```

## 2. Breakpoints

| Name | Width | Target Device |
|------|-------|---------------|
| **`xs`** | <640px | Small phones |
| **`sm`** | ≥640px | Large phones, small tablets |
| **`md`** | ≥768px | Tablets |
| **`lg`** | ≥1024px | Small laptops, landscape tablets |
| **`xl`** | ≥1280px | Desktops |
| **`2xl`** | ≥1536px | Large desktops |

### Tailwind Implementation
```typescript
// tailwind.config.ts
screens: {
  'sm': '640px',
  'md': '768px',
  'lg': '1024px',
  'xl': '1280px',
  '2xl': '1536px',
}
```

## 3. Responsive Patterns

### 3.1 Navigation
```
Mobile (<1024px):
  ┌──────────────────────┐
  │ [Logo]      [☰ Menu] │
  └──────────────────────┘
  ┌──────────────────────┐
  │ Full-screen overlay  │
  │ • Navigation links   │
  │ • Language switch    │
  │ • Search             │
  │ • CTA button         │
  └──────────────────────┘

Desktop (≥1024px):
  ┌────────────────────────────────────────────┐
  │ [Logo]  Nav...  [Search] [Lang] [CTA]      │
  └────────────────────────────────────────────┘
```

### 3.2 Grid Columns
```
Mobile:  1 column (stacked)
Tablet:  2 columns
Desktop: 3 or 4 columns
```

### 3.3 Typography Scale
```
Mobile:   1 step smaller than desktop
Tablet:   Intermediate
Desktop:  Full scale
```

### 3.4 Images
```html
<!-- Responsive images with srcset -->
<img
  src="image-800w.jpg"
  srcset="image-400w.jpg 400w,
          image-800w.jpg 800w,
          image-1200w.jpg 1200w"
  sizes="(max-width: 768px) 100vw,
         (max-width: 1280px) 50vw,
         33vw"
  alt="Description"
  loading="lazy"
  width="800"
  height="600"
/>
```

## 4. Touch Target Requirements

| Element | Minimum Size |
|---------|-------------|
| Buttons | 44×44px (WCAG AAA recommends 44px) |
| Links in nav | 44px height |
| Form inputs | 44px height |
| Icon buttons | 44×44px with padding |
| Checkbox/Radio | 24×24px + label padding |

## 5. Responsive Testing Checklist

Every page/template must be tested on:

- [ ] iPhone SE (375px)
- [ ] iPhone 14 (390px)
- [ ] Samsung Galaxy (412px)
- [ ] iPad (768px)
- [ ] iPad Pro (1024px)
- [ ] MacBook 13" (1280px)
- [ ] MacBook 16" (1440px)
- [ ] Desktop 1920px
- [ ] Desktop 2560px

## 6. Conditional Loading

```php
// Only load heavy components on desktop
function eximera_should_load_component( string $component ): bool {
    if ( wp_is_mobile() && in_array( $component, [ 'mega-menu', 'animated-hero' ] ) ) {
        return false;
    }
    return true;
}

// Serve WebP with AVIF fallback for images
<picture>
  <source srcset="image.avif" type="image/avif">
  <source srcset="image.webp" type="image/webp">
  <img src="image.jpg" alt="..." loading="lazy">
</picture>
```

## 7. Print Styles

```css
@media print {
  .no-print { display: none !important; }
  
  body {
    font-size: 12pt;
    line-height: 1.5;
    color: #000;
    background: #fff;
  }
  
  a[href]::after {
    content: " (" attr(href) ")";
  }
  
  /* Expand all accordions */
  [aria-expanded="false"] + * { display: block !important; }
}
```
