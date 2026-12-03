# DS-002 — Typography

> **Version:** 1.0.0

---

## 1. Font Family

| Role | Font | Fallback | Usage |
|------|------|----------|-------|
| **Primary (Heading + Body)** | Inter | system-ui, -apple-system, sans-serif | All text |
| **Monospace** | JetBrains Mono | 'Courier New', monospace | Code, data tables, tracking numbers |

### @font-face Strategy
```css
/* Self-hosted, subset to Latin + Latin Extended + Turkish */
@font-face {
  font-family: 'Inter';
  font-style: normal;
  font-weight: 400;
  font-display: swap;
  src: url('/fonts/inter-regular.woff2') format('woff2');
}
```

**Do NOT load from Google Fonts CDN** — self-host for performance, privacy, and reliability.

## 2. Type Scale

| Token | Size (rem) | Size (px) | Line Height | Usage |
|-------|-----------|-----------|-------------|-------|
| `text-xs` | 0.75rem | 12px | 1rem (16px) | Captions, legal, metadata |
| `text-sm` | 0.875rem | 14px | 1.25rem (20px) | Secondary body, form labels |
| `text-base` | 1rem | 16px | 1.5rem (24px) | Body text — **default** |
| `text-lg` | 1.125rem | 18px | 1.75rem (28px) | Large body, intro paragraphs |
| `text-xl` | 1.25rem | 20px | 1.75rem (28px) | Subheadings, featured text |
| `text-2xl` | 1.5rem | 24px | 2rem (32px) | H4, card headings |
| `text-3xl` | 1.875rem | 30px | 2.25rem (36px) | H3 |
| `text-4xl` | 2.25rem | 36px | 2.5rem (40px) | H2 |
| `text-5xl` | 3rem | 48px | 1.1 (line-height) | H1 |
| `text-6xl` | 3.75rem | 60px | 1.1 | Hero headline |

## 3. Heading Hierarchy

```html
<!-- Only ONE h1 per page -->
<h1 class="text-5xl font-bold tracking-tight">Page Title</h1>

<!-- h2: Major sections -->
<h2 class="text-4xl font-semibold">Section Title</h2>

<!-- h3: Sub-sections -->
<h3 class="text-3xl font-semibold">Sub-section</h3>

<!-- h4: Card/content headings -->
<h4 class="text-2xl font-medium">Card Title</h4>
```

## 4. Font Weights

| Weight | Class | Usage |
|--------|-------|-------|
| 300 | `font-light` | Hero subtitles (sparingly) |
| 400 | `font-normal` | Body text — **default** |
| 500 | `font-medium` | UI elements, buttons, navigation |
| 600 | `font-semibold` | Subheadings, emphasis |
| 700 | `font-bold` | Major headings |
| 800 | `font-extrabold` | Hero headlines (sparingly) |

**No weight below 300 or above 800** — not loaded.

## 5. Body Text Rules

- **Maximum line length:** 70 characters per line (~40rem container)
- **Minimum font size:** 1rem (16px) — never smaller for body text
- **Line height:** 1.5 for body, 1.25-1.3 for headings
- **Paragraph spacing:** `margin-bottom: 1em`

## 6. Responsive Typography

```css
/* Fluid type using clamp() */
.hero-headline {
  font-size: clamp(2rem, 5vw, 3.75rem);
}

/* Step-down approach */
@screen md  { .page-title { font-size: 3rem; } }
@screen lg  { .page-title { font-size: 3.75rem; } }
```

## 7. Special Text Treatments

| Element | Treatment |
|---------|-----------|
| **Tracking Numbers** | Monospace, uppercase, letter-spacing |
| **Statistics/Numbers** | Tabular figures (`font-variant-numeric: tabular-nums`) |
| **Pull quotes** | Larger, lighter weight, italic, decorative quote marks |
| **Legal/Disclaimer** | Small (`text-xs`), muted color |
| **Code/Document IDs** | Monospace, background highlight |
| **Links (inline)** | Underline on hover, brand color |
| **Emphasis** | Semibold weight, never italic for emphasis |
