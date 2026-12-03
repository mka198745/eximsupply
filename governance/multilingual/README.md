# EXIMERA NEXUS — Multilingual System Index

> **Document Version:** 1.0.0  
> **Last Updated:** 2026-01-20  
> **Owner:** Lead WordPress Enterprise Architect  
> **Status:** Active

---

## Purpose

The Multilingual System defines the complete internationalization (i18n) and localization (l10n) architecture for EXIMERA NEXUS — ensuring the platform serves global audiences across all phases.

---

## Multilingual Documents

| ID | Document | Scope |
|----|----------|-------|
| ML-001 | [Multilingual Architecture](architecture.md) | System design, plugin strategy |
| ML-002 | [Translation Standards](translation-standards.md) | String extraction, PO/MO, workflow |
| ML-003 | [Locale Configuration](locale-configuration.md) | Per-locale settings, formats |
| ML-004 | [RTL Implementation](rtl-implementation.md) | Right-to-left language support |
| ML-005 | [Content Translation Workflow](content-workflow.md) | Editorial process, quality gates |
| ML-006 | [Language URL Strategy](url-strategy.md) | URL patterns, hreflang, detection |

---

## Language Phases

| Phase | Languages | Code | Script | Direction |
|-------|-----------|------|--------|-----------|
| **Phase 1** | English | `en` | Latin | LTR |
| **Phase 1** | Turkish | `tr` | Latin | LTR |
| **Phase 2** | Chinese (Simplified) | `zh` | Han | LTR |
| **Phase 2** | Spanish | `es` | Latin | LTR |
| **Phase 3** | Arabic | `ar` | Arabic | **RTL** |
| **Phase 3** | Russian | `ru` | Cyrillic | LTR |
| **Phase 4** | French | `fr` | Latin | LTR |
| **Phase 4** | Portuguese | `pt` | Latin | LTR |
| **Phase 4** | German | `de` | Latin | LTR |
| **Phase 4** | Japanese | `ja` | Japanese | LTR |

---

## Technology Stack

| Component | Tool |
|-----------|------|
| Multilingual Plugin | WPML (preferred) or Polylang Pro |
| String Translation | WordPress gettext (`.po`/`.mo`) |
| URL Strategy | Subdirectory (`/en/`, `/tr/`) |
| SEO | Hreflang via WPML/Yoast |
| RTL | CSS logical properties |
| Translation Management | WPML Translation Management (Phase 2+) |

---

## Guiding Principles

1. **All strings translatable** — Zero hardcoded user-facing strings
2. **URL-based language** — No session/cookie-based language switching for SEO
3. **Content parity** — All Phase 1 content available in EN + TR
4. **RTL-ready from day one** — CSS uses logical properties, not physical
5. **No auto-translation for SEO content** — Human translation for service pages
6. **Translation memory** — Reuse translations across phases
