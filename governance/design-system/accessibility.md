# DS-007 — Accessibility (WCAG 2.1 AA)

> **Version:** 1.0.0

---

## 1. Accessibility Target

**WCAG 2.1 Level AA** compliance on all pages, templates, and components.

### Why AA, not just A?
- Legal requirement in many jurisdictions (EU, US Section 508 refresh)
- Covers the most critical barriers for users with disabilities
- Achievable without compromising design quality

## 2. Four Principles (POUR)

### 2.1 Perceivable
| Requirement | Implementation |
|-------------|---------------|
| **Text alternatives** | All images have `alt` text (descriptive or empty for decorative) |
| **Time-based media** | Videos have captions; audio has transcripts |
| **Adaptable** | Content makes sense when linearized (no CSS) |
| **Distinguishable** | Color not sole way to convey info; contrast meets AA |

### 2.2 Operable
| Requirement | Implementation |
|-------------|---------------|
| **Keyboard accessible** | All functionality via keyboard (Tab, Enter, Escape, Arrow keys) |
| **No keyboard traps** | Focus can leave any component |
| **Enough time** | No auto-advancing content without pause/stop |
| **Seizures** | Nothing flashes >3 times/second |
| **Navigable** | Skip link, descriptive headings, focus order matches visual |

### 2.3 Understandable
| Requirement | Implementation |
|-------------|---------------|
| **Readable** | Language declared (`<html lang="en">`); clear simple language |
| **Predictable** | Consistent navigation; no unexpected context changes |
| **Input assistance** | Labels, error suggestions, confirmation on critical actions |

### 2.4 Robust
| Requirement | Implementation |
|-------------|---------------|
| **Compatible** | Valid HTML; ARIA used correctly; works with assistive tech |

## 3. Implementation Checklist

### 3.1 Semantic HTML
```html
<!-- ✅ Use semantic elements -->
<header>
  <nav aria-label="Main navigation">...</nav>
</header>
<main id="main-content">
  <article>
    <h1>Page Title</h1>
    <section>
      <h2>Section</h2>
    </section>
  </article>
</main>
<footer>...</footer>

<!-- ❌ Avoid div soup -->
<div class="header">
  <div class="nav">...</div>
</div>
<div class="main">
  <div class="article">...</div>
</div>
```

### 3.2 ARIA Landmarks
```html
<header role="banner">...</header>
<nav role="navigation" aria-label="Main">...</nav>
<main role="main" id="main-content">...</main>
<aside role="complementary">...</aside>
<footer role="contentinfo">...</footer>
<form role="search" aria-label="Site search">...</form>
```

### 3.3 Skip Link
```html
<a href="#main-content" class="skip-link">
  Skip to main content
</a>
```
```css
.skip-link {
  position: absolute;
  top: -100%;
  left: 0;
  z-index: 9999;
  padding: 0.5rem 1rem;
  background: #2563EB;
  color: white;
}
.skip-link:focus {
  top: 0;
}
```

### 3.4 Focus Management
```css
/* Visible focus ring on all interactive elements */
*:focus-visible {
  outline: 2px solid #2563EB;
  outline-offset: 2px;
}

/* Remove default focus for mouse users only */
*:focus:not(:focus-visible) {
  outline: none;
}
```

### 3.5 Forms
```html
<!-- Every input has a label -->
<label for="email">Email Address</label>
<input
  type="email"
  id="email"
  name="email"
  required
  aria-required="true"
  aria-describedby="email-hint email-error"
/>
<span id="email-hint" class="helper-text">We'll never share your email.</span>
<span id="email-error" class="error-text" role="alert">Please enter a valid email.</span>
```

### 3.6 Dynamic Content
```html
<!-- Loading state -->
<div role="status" aria-live="polite" aria-atomic="true">
  <span class="sr-only">Loading results...</span>
</div>

<!-- Error/update notification -->
<div role="alert" aria-live="assertive">
  Form submitted successfully!
</div>
```

### 3.7 Modals
```html
<div
  role="dialog"
  aria-modal="true"
  aria-labelledby="modal-title"
  aria-describedby="modal-desc"
>
  <h2 id="modal-title">Confirm Delete</h2>
  <p id="modal-desc">Are you sure? This cannot be undone.</p>
  <button>Confirm</button>
  <button>Cancel</button>
</div>
<!-- Focus trap MUST be implemented via JS -->
<!-- Focus returns to trigger element on close -->
```

## 4. Screen Reader Only Utility
```css
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  padding: 0;
  margin: -1px;
  overflow: hidden;
  clip: rect(0, 0, 0, 0);
  white-space: nowrap;
  border: 0;
}
```

## 5. Testing Tools

| Tool | Type | Usage |
|------|------|-------|
| axe DevTools | Browser extension | Automated audit per page |
| WAVE | Browser extension | Visual overlay of issues |
| Lighthouse | Chrome DevTools | Accessibility score |
| NVDA / VoiceOver | Screen reader | Manual testing |
| Pa11y CI | CLI | CI integration |
| Contrast Checker | Browser/App | Color contrast verification |

## 6. Accessibility in CI

```javascript
// pa11y.config.js
module.exports = {
  standard: 'WCAG2AA',
  runners: ['htmlcs', 'axe'],
  ignore: [
    // WordPress admin bar (not user-facing)
    'WCAG2AA.Principle1.Guideline1_4.1_4_3.G18.Fail',
  ],
};
```
