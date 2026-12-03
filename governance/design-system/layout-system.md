# DS-005 — Layout System

> **Version:** 1.0.0

---

## 1. Grid System

### 1.1 Base Grid
```
12-column grid
Gutter: 1.5rem (24px) on desktop, 1rem (16px) on tablet/mobile
Max container width: 1280px
```

### 1.2 Container
```css
.container {
  max-width: 1280px;          /* 80rem */
  margin-inline: auto;         /* RTL-safe centering */
  padding-inline: 1.5rem;      /* 24px side padding */
}

/* Tablet */
@screen md {
  .container { padding-inline: 2rem; }
}

/* Desktop */
@screen lg {
  .container { padding-inline: 2.5rem; }
}
```

## 2. Spacing Scale

| Token | Size | Usage |
|-------|------|-------|
| `space-0` | 0 | No spacing |
| `space-1` | 0.25rem (4px) | Tight inline spacing |
| `space-2` | 0.5rem (8px) | Inline elements |
| `space-3` | 0.75rem (12px) | Compact padding |
| `space-4` | 1rem (16px) | **Default spacing unit** |
| `space-5` | 1.25rem (20px) | Medium gaps |
| `space-6` | 1.5rem (24px) | Section padding (mobile) |
| `space-8` | 2rem (32px) | Card padding |
| `space-10` | 2.5rem (40px) | Section padding (tablet) |
| `space-12` | 3rem (48px) | Section padding (desktop) |
| `space-16` | 4rem (64px) | Large section gaps |
| `space-20` | 5rem (80px) | Hero padding |
| `space-24` | 6rem (96px) | Major section divider |

## 3. Section Spacing

### Vertical Rhythm
```
Hero section:        padding-block: space-20 (80px) → space-24 (96px)
Section:             padding-block: space-12 (48px) → space-16 (64px)
Compact section:     padding-block: space-8 (32px) → space-10 (40px)
Footer:              padding-block: space-16 (64px)
```

### Section Stack
```html
<main>
  <!-- Hero -->
  <section class="py-20 md:py-24">...</section>
  
  <!-- Services Grid -->
  <section class="py-12 md:py-16 bg-neutral-50">...</section>
  
  <!-- Stats -->
  <section class="py-10 md:py-12 bg-primary-600 text-white">...</section>
  
  <!-- Testimonials -->
  <section class="py-12 md:py-16">...</section>
  
  <!-- CTA -->
  <section class="py-16 md:py-20">...</section>
</main>
```

**Alternate background colors between sections** for visual separation.

## 4. Common Layout Patterns

### 4.1 Full-Width with Contained Content
```html
<section class="bg-neutral-50">
  <div class="container">...</div>
</section>
```

### 4.2 Two-Column (Content + Sidebar)
```html
<div class="container">
  <div class="grid grid-cols-1 lg:grid-cols-3 gap-8 lg:gap-12">
    <main class="lg:col-span-2">...</main>
    <aside class="lg:col-span-1">...</aside>
  </div>
</div>
```

### 4.3 Three-Column Grid
```html
<div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 md:gap-8">
  <div class="card">...</div>
  <div class="card">...</div>
  <div class="card">...</div>
</div>
```

### 4.4 Split Hero (Text + Image)
```html
<section class="container grid grid-cols-1 lg:grid-cols-2 gap-12 items-center py-20">
  <div class="hero-content">...</div>
  <div class="hero-image">...</div>
</section>
```

### 4.5 Centered Content (Narrow)
```html
<div class="container max-w-3xl">
  <!-- Blog post, legal page, focused content -->
</div>
```

## 5. Navigation Layout

### Header Structure
```
┌──────────────────────────────────────────────────────┐
│  [Logo]    [Nav Items...]    [Search] [Lang] [CTA]   │  ← 80px height
└──────────────────────────────────────────────────────┘
```

### Footer Structure
```
┌──────────────────────────────────────────────────────┐
│  [Logo+Desc] [Services] [Company] [Resources]        │  ← 4 columns
│                                                     │
│  ──────────────────────────────────────────────      │  ← divider
│  [Copyright]          [Social Icons] [Legal Links]   │  ← bottom bar
└──────────────────────────────────────────────────────┘
```

## 6. Page-Specific Layouts

### Homepage
```
1. Hero Banner (full-width)
2. Services Grid (3 columns)
3. Stats Counter (4 columns)
4. Featured Case Studies (2 or 3 cards)
5. Testimonials (carousel)
6. Global Reach Map (full-width)
7. CTA Banner (full-width)
```

### Service Page
```
1. Page Hero (title + breadcrumbs)
2. Service Detail (2-col: content + sidebar)
   - Overview
   - Process steps
   - Benefits
   - Related services
   - CTA
```

### Blog Index
```
1. Page Hero
2. Grid: Posts (3-col) with sidebar filters
3. Pagination
```

### Blog Single
```
1. Featured image (full-width)
2. Content (centered, max-w-3xl)
3. Author bio
4. Related posts (3-col grid)
```
