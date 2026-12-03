# SK-004 — Theme Development

> **Tier:** L2 — Senior  
> **Criticality:** Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

Enterprise WordPress theme development with modern build tooling, block editor support, accessibility compliance, performance optimization, and maintainable architecture.

## 2. Core Competencies

### 2.1 Theme Architecture
- Block-based theme development (`theme.json`, block templates)
- Hybrid approach: classic + block coexistence
- Template hierarchy mastery
- Template parts and template part areas
- `functions.php` organization: modular includes, no monolithic files

### 2.2 Frontend Engineering
- Build tooling: Vite or Webpack with hot reload
- CSS methodology: BEM, ITCSS, or Tailwind utility-first
- JavaScript: vanilla ES6+ or React for interactive components
- Asset versioning and cache-busting
- Critical CSS extraction and deferred loading

### 2.3 Block Editor (Gutenberg)
- Custom block development with `@wordpress/scripts`
- Block patterns for content editors
- Block variations for existing core blocks
- `theme.json` configuration: colors, typography, spacing, custom properties
- Block styles (`register_block_style`)
- Editor styles parity with frontend

### 2.4 Accessibility (WCAG 2.1 AA)
- Semantic HTML structure
- ARIA landmarks and labels
- Keyboard navigation support
- Focus management for dynamic content
- Skip-to-content link
- Screen reader text utilities
- Color contrast ≥ 4.5:1 for normal text

### 2.5 Performance
- Lighthouse score target: >95 Performance
- Core Web Vitals: LCP <2.5s, FID <100ms, CLS <0.1
- Asset optimization: minification, tree-shaking, code splitting
- Image optimization: WebP/AVIF, responsive `srcset`, lazy loading
- Font loading strategy: `font-display: swap`, subset fonts
- Script loading: `defer`/`async` with dependency management

## 3. EXIMERA Theme Structure

```
eximera-theme/
├── theme.json                 # Global settings & styles
├── style.css                  # Theme header only
├── functions.php              # Bootstrap
├── inc/                       # PHP includes
│   ├── setup.php
│   ├── assets.php
│   ├── security.php
│   └── integrations/
├── src/                       # Build source
│   ├── js/
│   ├── css/
│   └── blocks/
├── templates/                 # Block templates
├── parts/                     # Template parts
├── patterns/                  # Block patterns
└── languages/                 # Translations
```

## 5. Acceptance Criteria

- [ ] Theme passes Theme Check plugin
- [ ] 100% WCAG 2.1 AA compliance on all templates
- [ ] Lighthouse Performance >95
- [ ] theme.json fully configured with design tokens
- [ ] Zero console errors, zero PHP notices/warnings
