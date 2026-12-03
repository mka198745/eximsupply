# SK-010 — Multilingual Systems

> **Tier:** L2 — Senior  
> **Criticality:** High  
> **Version:** 1.0.0

---

## 1. Skill Definition

Enterprise multilingual WordPress implementation: translation management, locale handling, RTL support, content localization workflows, and SEO implications.

## 2. Core Competencies

### 2.1 Multilingual Architecture
- Plugin evaluation: WPML vs Polylang vs MultilingualPress
- URL strategy: subdirectory (`/en/`, `/tr/`), subdomain, or domain
- Language negotiation: URL-based primary, browser detection fallback
- Content translation vs content duplication strategy
- Hreflang implementation for SEO

### 2.2 Translation Management
- String translation: PO/MO files, `__()`, `_e()`, `_x()`, `_n()`
- Template string audit and extraction
- Translation memory for consistency
- Professional translation workflow integration
- Machine translation with human review (Phase 4)

### 2.3 RTL Support
- CSS logical properties (`margin-inline-start`, `padding-inline-end`)
- RTL-aware flexbox/grid layouts
- Icon direction mirroring
- Typography considerations for Arabic script
- Testing: Arabic, Hebrew, Farsi

### 2.4 Locale-Specific Features
- Number formatting: decimal separator, thousands separator
- Date formatting: locale-aware formats
- Currency: symbol position, decimal precision
- Address formats: localized field ordering
- Phone number: country-specific validation

## 3. EXIMERA Language Strategy

| Phase | Languages | Strategy |
|-------|-----------|----------|
| Phase 1 | EN (primary), TR | Core website bilingual |
| Phase 2 | + ZH (Chinese), ES (Spanish) | Customer portal expansion |
| Phase 3 | + AR (Arabic), RU (Russian) | Supplier portal expansion |
| Phase 4 | + FR, PT, DE, JP | AI-powered auto-translation |

## 4. Implementation Standards

- All theme/plugin strings wrapped in gettext functions
- Text domain: `eximera` (theme), per-plugin text domains
- No hardcoded strings in template files
- PO files managed via repository (not auto-generated on deploy)
- Translation completeness: 100% for Phase 1 languages

## 5. Acceptance Criteria

- [ ] All frontend strings translatable (zero hardcoded)
- [ ] Language switcher accessible and keyboard-navigable
- [ ] Hreflang tags correct for all active locales
- [ ] RTL CSS fully tested for all templates
- [ ] Translation workflow documented for content editors
