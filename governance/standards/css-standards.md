# DEV-003 — CSS Standards

> **Version:** 1.0.0

---

## 1. Tailwind CSS First

All styling via Tailwind utility classes. Custom CSS only when Tailwind cannot express the design.

```html
<!-- ✅ Tailwind utilities -->
<button class="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 text-white rounded-lg font-medium transition-colors duration-150 hover:bg-primary-700 focus-visible:outline-2 focus-visible:outline-primary-600 focus-visible:outline-offset-2 disabled:opacity-50 disabled:cursor-not-allowed">
  <svg class="w-5 h-5" aria-hidden="true">...</svg>
  Get a Quote
</button>
```

```html
<!-- ❌ Custom CSS (unless Tailwind can't express it) -->
<button class="custom-button">Get a Quote</button>
<style>
.custom-button {
  display: inline-flex;
  padding: 1.5rem 3rem;
  background: #2563EB;
  /* ... */
}
</style>
```

## 2. Tailwind Configuration Extension

```typescript
// tailwind.config.ts
export default {
  theme: {
    extend: {
      // Design tokens from design system
      colors: { /* DS-003 color palette */ },
      fontFamily: { /* DS-002 typography */ },
      spacing: { /* DS-005 layout */ },
    },
  },
  plugins: [
    // Custom utility: container with design system max-width
    function({ addComponents, theme }) {
      addComponents({
        '.eximera-container': {
          maxWidth: '1280px',
          marginInline: 'auto',
          paddingInline: theme('spacing.6'),
          '@screen md': { paddingInline: theme('spacing.8') },
          '@screen lg': { paddingInline: theme('spacing.10') },
        },
      });
    },
  ],
};
```

## 3. Custom CSS — BEM Naming

When custom CSS is unavoidable, use BEM:

```css
/* Block */
.service-card {}

/* Element */
.service-card__icon {}
.service-card__title {}
.service-card__description {}

/* Modifier */
.service-card--featured {}
.service-card--compact {}

/* Responsive modifier */
.service-card--horizontal {}
```

### BEM Rules
- Block: lowercase, hyphens for multi-word (`.shipment-tracker`)
- Element: `__` separator (`.shipment-tracker__timeline`)
- Modifier: `--` separator (`.shipment-tracker--loading`)
- Never nest beyond 2 levels in SCSS
- Never combine BEM with Tailwind on the same element

## 4. CSS Logical Properties — RTL-Ready

```css
/* ✅ Always use logical properties */
.card {
  margin-inline-start: 1rem;
  padding-inline: 1.5rem;
  border-inline-end: 1px solid var(--color-neutral-200);
  text-align: start;
}

/* ❌ Never use physical properties */
.card {
  margin-left: 1rem;     /* Breaks in RTL */
  padding-left: 1.5rem;  /* Breaks in RTL */
  padding-right: 1.5rem; /* Breaks in RTL */
  border-right: 1px;     /* Breaks in RTL */
  text-align: left;      /* Breaks in RTL */
}
```

## 5. CSS Custom Properties (Design Tokens)

```css
:root {
  /* Colors — from DS-003 */
  --color-primary-600: #2563EB;
  --color-primary-700: #1D4ED8;
  --color-neutral-50: #F8FAFC;
  --color-neutral-900: #0F172A;
  
  /* Typography — from DS-002 */
  --font-family-body: 'Inter', system-ui, sans-serif;
  --font-size-base: 1rem;
  
  /* Spacing — from DS-005 */
  --space-4: 1rem;
  --space-8: 2rem;
  
  /* Motion — from DS-009 */
  --duration-fast: 150ms;
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
}
```

## 6. Responsive Design

```html
<!-- Mobile-first with Tailwind breakpoints -->
<div class="
  grid
  grid-cols-1               /* Mobile: 1 column */
  gap-6                      /* Mobile gap */
  md:grid-cols-2             /* Tablet: 2 columns */
  md:gap-8                   /* Tablet: larger gap */
  lg:grid-cols-3             /* Desktop: 3 columns */
  lg:gap-10                  /* Desktop: largest gap */
">
```

## 7. No Inline Styles

```html
<!-- ❌ Inline styles -->
<div style="padding: 20px; background: #f0f0f0;">

<!-- ❌ Inline style via JS -->
<div style="{{ padding: '20px' }}">

<!-- ✅ Tailwind classes -->
<div class="p-5 bg-neutral-100">

<!-- ✅ CSS custom property (for truly dynamic values) -->
<div style="--delay: 200ms;" class="animate-fade-in">
```

## 8. Print Styles

```css
@media print {
  /* Hide non-essential */
  .no-print,
  nav,
  footer,
  .cookie-banner { display: none !important; }
  
  /* Ensure readability */
  body {
    font-size: 12pt;
    line-height: 1.5;
    color: #000;
    background: #fff;
  }
  
  /* Show URLs after links */
  a[href]:not([href^="#"]):not([href^="javascript"])::after {
    content: " (" attr(href) ")";
    font-size: 0.8em;
    color: #666;
  }
}
```

## 9. Stylelint Configuration

```javascript
// .stylelintrc.js
module.exports = {
  extends: ['stylelint-config-standard'],
  rules: {
    'declaration-no-important': true,
    'selector-class-pattern': '^[a-z][a-zA-Z0-9_-]+$', // BEM + Tailwind
    'declaration-property-value-no-unknown': true,
    'no-duplicate-selectors': true,
    'no-invalid-position-at-import-rule': true,
    'color-no-invalid-hex': true,
    'max-nesting-depth': 3,
    'declaration-empty-line-before': 'never',
    'rule-empty-line-before': ['always', { except: ['first-nested'] }],
  },
};
```

## 10. CSS Performance Rules

- Avoid `@extend` (generates large selectors)
- Avoid deep nesting (>3 levels)
- Avoid expensive properties in animations (only `transform` + `opacity`)
- Use `will-change` sparingly and remove after animation
- Avoid `*` universal selector for performance-sensitive styles
- Use `contain` property for off-screen content
