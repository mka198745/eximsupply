# SEO-006 — International SEO

> **Version:** 1.0.0

---

## 1. International SEO Architecture

EXIMERA NEXUS targets global markets. International SEO ensures correct language/region pages appear in correct search results.

## 2. URL Strategy

### Decision: Subdirectory (`/en/`, `/tr/`)
```
https://eximeratrade.com/en/services/procurement/
https://eximeratrade.com/tr/hizmetler/tedarik/
```

### Why Subdirectory (not subdomain, not ccTLD)?
- Consolidates domain authority (single domain)
- Easier to manage (single WordPress install)
- Less infrastructure complexity (Phase 1)
- ccTLDs (eximeratrade.cn, eximeratrade.com.tr) considered for Phase 3+

## 3. Hreflang Implementation

```html
<!-- English (global default) -->
<link rel="alternate" hreflang="en" href="https://eximeratrade.com/en/services/procurement/" />

<!-- Turkish -->
<link rel="alternate" hreflang="tr" href="https://eximeratrade.com/tr/hizmetler/tedarik/" />

<!-- Chinese (Phase 2) -->
<link rel="alternate" hreflang="zh" href="https://eximeratrade.com/zh/services/procurement/" />

<!-- x-default (language selector page) -->
<link rel="alternate" hreflang="x-default" href="https://eximeratrade.com/en/services/procurement/" />
```

### Hreflang Rules
- Every page must have self-referencing hreflang
- Every translation must have bidirectional hreflang
- x-default points to English (global default)
- Validate via Google Search Console International Targeting report
- No broken hreflang (404 on alternate URLs)

## 4. Geo-Targeting in Google Search Console

| Language | Target Country | GSC Setting |
|----------|---------------|-------------|
| `/en/` | Global (unlisted) | No geo-target |
| `/tr/` | Turkey | Geo-target TR |

**Do NOT geo-target English** — English serves global audience.

## 5. Content Localization vs Translation

### Translation
- Service pages: direct translation
- About page: direct translation
- Contact page: direct translation + local phone/address

### Localization (Adapted Content)
- Blog posts: local market examples, local case studies
- Case studies: region-specific
- Homepage: localized testimonials, stats
- Service descriptions: local regulatory references

## 6. Multilingual Content Rules

- No automatic translation for SEO-critical content (human review required)
- Machine translation acceptable for blog (with human edit, Phase 4)
- Localized meta titles and descriptions
- Localized URL slugs (not just translated content)
- Localized alt text on images
- Localized schema markup
- Localized breadcrumbs

## 7. Language Selector UX

```html
<!-- Visible language switcher in header -->
<nav aria-label="Language selector">
  <button aria-expanded="false" aria-haspopup="true">
    🌐 English
  </button>
  <ul role="menu">
    <li><a href="/en/..." hreflang="en" lang="en">English</a></li>
    <li><a href="/tr/..." hreflang="tr" lang="tr">Türkçe</a></li>
  </ul>
</nav>
```

### Rules
- Language names in native form (English, Türkçe, 中文)
- Current language indicated
- Flag icons optional (country ≠ language) — if used, pair with language name
- Accessible via keyboard
- No automatic redirect based on browser language (use `x-default` + suggest banner)

## 8. International SEO Checklist

- [ ] Hreflang tags correct and bidirectional
- [ ] x-default set correctly
- [ ] No hreflang to 404 pages
- [ ] Canonical tags point to correct language version
- [ ] GSC International Targeting configured
- [ ] Language switcher accessible
- [ ] Localized meta (title, description, OG)
- [ ] Localized Schema markup
- [ ] Sitemaps include all language versions
- [ ] No mixed-language content on same page
- [ ] Currency/measurement units localized where relevant
