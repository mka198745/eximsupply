# DS-009 — Motion Design

> **Version:** 1.0.0

---

## 1. Motion Design Principles

1. **Purposeful** — Every animation has a reason. Guide attention, provide feedback, show relationships.
2. **Fast** — Animations complete in 150–300ms. Never feel sluggish.
3. **Natural** — Use easing curves that mimic real-world physics.
4. **Accessible** — Respect `prefers-reduced-motion`. No distracting loops.
5. **Performant** — Animate only `transform` and `opacity`. Never trigger layout.

## 2. Duration Scale

| Token | Duration | Usage |
|-------|----------|-------|
| `duration-instant` | 0ms | Instant changes |
| `duration-fast` | 150ms | Micro-interactions, hover states, focus transitions |
| `duration-normal` | 250ms | **Default** — UI state changes, page transitions |
| `duration-slow` | 350ms | Emphasis animations, hero elements |
| `duration-very-slow` | 500ms | Page transitions, complex animations |

## 3. Easing Curves

```css
:root {
  /* Standard — starts fast, ends slow (most common) */
  --ease-out: cubic-bezier(0, 0, 0.2, 1);
  
  /* Enter — objects appearing */
  --ease-in: cubic-bezier(0.4, 0, 1, 1);
  
  /* In & Out — objects moving within frame */
  --ease-in-out: cubic-bezier(0.4, 0, 0.2, 1);
  
  /* Emphasized — dramatic entrances */
  --ease-emphasized: cubic-bezier(0.05, 0.7, 0.1, 1);
  
  /* Bounce — playful interactions (sparingly) */
  --ease-bounce: cubic-bezier(0.68, -0.55, 0.265, 1.55);
}
```

### Tailwind Config
```typescript
// tailwind.config.ts
transitionTimingFunction: {
  'out': 'cubic-bezier(0, 0, 0.2, 1)',
  'in': 'cubic-bezier(0.4, 0, 1, 1)',
  'in-out': 'cubic-bezier(0.4, 0, 0.2, 1)',
  'emphasized': 'cubic-bezier(0.05, 0.7, 0.1, 1)',
},
transitionDuration: {
  '150': '150ms',
  '250': '250ms',
  '350': '350ms',
  '500': '500ms',
},
```

## 4. Animation Patterns

### 4.1 Hover Transitions
```css
/* Buttons, links, cards */
.interactive {
  transition: background-color 150ms var(--ease-out),
              color 150ms var(--ease-out),
              transform 150ms var(--ease-out),
              box-shadow 150ms var(--ease-out);
}

.interactive:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}
```

### 4.2 Fade + Slide In (Scroll Reveal)
```css
.reveal {
  opacity: 0;
  transform: translateY(20px);
  transition: opacity 500ms var(--ease-out),
              transform 500ms var(--ease-out);
}

.reveal.is-visible {
  opacity: 1;
  transform: translateY(0);
}
```

### 4.3 Skeleton Loading
```css
.skeleton {
  background: linear-gradient(
    90deg,
    var(--color-neutral-200) 25%,
    var(--color-neutral-100) 50%,
    var(--color-neutral-200) 75%
  );
  background-size: 200% 100%;
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { background-position: -200% 0; }
  100% { background-position: 200% 0; }
}
```

### 4.4 Modal / Dialog
```css
.modal-overlay {
  opacity: 0;
  transition: opacity 200ms var(--ease-out);
}

.modal-overlay.is-open {
  opacity: 1;
}

.modal-content {
  opacity: 0;
  transform: scale(0.95) translateY(-10px);
  transition: opacity 250ms var(--ease-out),
              transform 250ms var(--ease-out);
}

.modal-content.is-open {
  opacity: 1;
  transform: scale(1) translateY(0);
}
```

### 4.5 Drawer / Slide-out Menu
```css
.drawer {
  transform: translateX(100%);
  transition: transform 300ms var(--ease-emphasized);
}

.drawer.is-open {
  transform: translateX(0);
}

/* RTL-aware */
[dir="rtl"] .drawer {
  transform: translateX(-100%);
}
[dir="rtl"] .drawer.is-open {
  transform: translateX(0);
}
```

## 5. Stats Counter Animation

```typescript
// Animated number counter
function animateValue(element: HTMLElement, start: number, end: number, duration: number) {
  const startTime = performance.now();
  
  function update(currentTime: number) {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);
    const eased = 1 - Math.pow(1 - progress, 3); // ease-out cubic
    const current = Math.floor(start + (end - start) * eased);
    element.textContent = current.toLocaleString();
    
    if (progress < 1) {
      requestAnimationFrame(update);
    }
  }
  
  requestAnimationFrame(update);
}
```

## 6. Page Transitions (Phase 2+)

For SPA-like navigation in the customer portal:
```css
.page-enter {
  opacity: 0;
  transform: translateY(10px);
}
.page-enter-active {
  opacity: 1;
  transform: translateY(0);
  transition: opacity 300ms var(--ease-out),
              transform 300ms var(--ease-out);
}
.page-exit {
  opacity: 1;
}
.page-exit-active {
  opacity: 0;
  transition: opacity 200ms var(--ease-in);
}
```

## 7. Reduced Motion

```css
@media (prefers-reduced-motion: reduce) {
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  
  .skeleton {
    animation: none;
  }
  
  .reveal {
    opacity: 1;
    transform: none;
  }
}
```

## 8. Animation Rules

- ❌ **No** animation >500ms (feels slow)
- ❌ **No** animating `width`, `height`, `top`, `left` (triggers layout)
- ❌ **No** infinite animations (except loading indicators)
- ❌ **No** animating more than 3 properties simultaneously
- ✅ **Prefer** `transform` and `opacity` (GPU-accelerated)
- ✅ **Use** `will-change` sparingly and only when needed
- ✅ **Test** on low-end devices (Moto G4 in Chrome DevTools)
