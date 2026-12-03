# ML-004 — RTL Implementation

> **Version:** 1.0.0

---

## 1. RTL Languages in Scope

| Phase | Language | Direction | Script |
|-------|----------|-----------|--------|
| Phase 3 | Arabic (`ar`) | RTL | Arabic |
| Future | Hebrew (`he`) | RTL | Hebrew |
| Future | Farsi (`fa`) | RTL | Persian |

## 2. WordPress RTL Basics

```php
// WordPress auto-loads RTL stylesheet if locale is RTL:
// style-rtl.css (classic themes)
// theme.json handles RTL for block themes

// Check if current locale is RTL
if ( is_rtl() ) {
    // Load additional RTL resources
}
```

## 3. CSS Logical Properties (Mandatory)

```css
/* ❌ Physical properties — break in RTL */
.element {
  margin-left: 1rem;
  padding-right: 2rem;
  border-left: 1px solid #ccc;
  text-align: left;
  float: left;
}

/* ✅ Logical properties — RTL-safe */
.element {
  margin-inline-start: 1rem;   /* Was margin-left */
  padding-inline-end: 2rem;    /* Was padding-right */
  border-inline-start: 1px solid #ccc; /* Was border-left */
  text-align: start;           /* Was text-align: left */
  float: inline-start;         /* Was float: left */
}
```

### Property Mapping

| Physical | Logical (RTL-Safe) |
|----------|-------------------|
| `margin-left` | `margin-inline-start` |
| `margin-right` | `margin-inline-end` |
| `padding-left` | `padding-inline-start` |
| `padding-right` | `padding-inline-end` |
| `border-left` | `border-inline-start` |
| `border-right` | `border-inline-end` |
| `left` | `inset-inline-start` |
| `right` | `inset-inline-end` |
| `text-align: left` | `text-align: start` |
| `text-align: right` | `text-align: end` |
| `float: left` | `float: inline-start` |
| `float: right` | `float: inline-end` |
| `border-radius: 4px 0 0 4px` | `border-start-start-radius` etc. |

## 4. Tailwind RTL Strategy

```typescript
// tailwind.config.ts
export default {
  // Use Tailwind's built-in logical properties
  // Most modern Tailwind classes already use logical properties
  
  // For RTL-specific overrides, use the rtl: variant
  plugins: [
    // Custom RTL variant plugin
    function({ addVariant }) {
      addVariant('rtl', '[dir="rtl"] &');
    },
  ],
};
```

```html
<!-- RTL-specific tweaks -->
<div class="ms-4 rtl:ms-0 rtl:me-4">
  <!-- In LTR: margin-left: 1rem -->
  <!-- In RTL: margin-right: 1rem -->
</div>

<!-- Icons that need mirroring -->
<svg class="rtl:scale-x-[-1]">
  <!-- Arrow icon: flip horizontally in RTL -->
</svg>
```

## 5. RTL Testing Checklist

### Layout
- [ ] Content flows right-to-left
- [ ] Text alignment correct (right-aligned for body)
- [ ] No horizontal scrollbar at any breakpoint
- [ ] Grid items order correct (visual order = DOM order)
- [ ] Flex row direction reverses properly

### Navigation
- [ ] Menu aligns to right
- [ ] Logo on the right (or centered)
- [ ] Hamburger menu position: right side
- [ ] Dropdown/submenu opens to the left

### Typography
- [ ] Arabic/Persian font loaded and applied
- [ ] Line height sufficient for Arabic script (1.6+)
- [ ] No italic text (Arabic doesn't have italic; use bold instead)
- [ ] Font size appropriate for Arabic readability

### Icons & Images
- [ ] Directional icons mirrored (arrows, chevrons, progress)
- [ ] Non-directional icons unchanged (search, user, settings)
- [ ] Images with text remain un-mirrored

### Forms
- [ ] Labels align right
- [ ] Input text starts from right
- [ ] Checkboxes/radios on the right of labels
- [ ] Validation icons/messages positioned correctly

### Interactions
- [ ] Swipe gestures reversed (swipe left = next)
- [ ] Carousel/slider navigation correct
- [ ] Drawer/modal slide direction correct

## 6. RTL Sass/Less Mixins (if used)

```scss
// rtl.scss
$direction: ltr !default;

@mixin rtl {
  [dir="rtl"] & {
    @content;
  }
}

// Usage
.sidebar {
  margin-inline-end: 2rem;
  
  @include rtl {
    // Additional RTL-only tweaks
  }
}
```

## 7. RTL in JavaScript

```typescript
// Detect RTL
const isRTL = document.documentElement.dir === 'rtl';

// Mirror directional animations
const slideDirection = isRTL ? '100%' : '-100%';

// Handle swipe direction
const threshold = isRTL ? -50 : 50; // Swipe threshold direction
```

## 8. Build Process

```bash
# Generate RTL CSS from LTR CSS
npx rtlcss style.css style-rtl.css

# Or use PostCSS plugin for automatic RTL generation
# postcss.config.js
module.exports = {
  plugins: [
    require('rtlcss')({
      // Auto-convert physical to logical
      // Add [dir="rtl"] prefix
    }),
  ],
};
```

## 9. RTL Design Considerations

- RTL is not just "flipped" — it's a different reading pattern
- Content hierarchy may need adjustment (most important on right)
- Numbers within RTL text remain LTR
- Mixed LTR/RTL content (English words in Arabic text) needs careful handling with `<bdi>` or `dir="auto"`
