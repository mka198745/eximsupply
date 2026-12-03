# EXIMERA NEXUS — Enterprise Governance System

> **Master Index Version:** 1.0.0  
> **Last Updated:** 2026-01-20  
> **Owner:** Lead WordPress Enterprise Architect  
> **Status:** Active — Phase 1  
> **Total Governance Files:** 72  
> **Company:** EXIMERA TRADE  
> **Theme:** Eximera Nexus

---

## ⛔ CRITICAL: Read Before Any Task

This governance system is the **single source of truth** for the entire EXIMERA NEXUS ecosystem.

**Every code decision, every architecture choice, every file generation MUST follow these documents.**

If any instruction conflicts with governance: **governance wins.**

---

## Governance Domains

```
┌────────────────────────────────────────────────────────────┐
│                    GOVERNANCE SYSTEM                        │
│                                                             │
│  ┌──────────┐  ┌──────────┐  ┌──────────────┐             │
│  │ SKILLS   │  │ RULES    │  │ WORKFLOWS    │             │
│  │ What we   │  │ What we   │  │ How we       │             │
│  │ know     │  │ enforce  │  │ operate     │             │
│  │ (11 docs)│  │ (8 docs) │  │ (7 docs)    │             │
│  └────┬─────┘  └────┬─────┘  └──────┬───────┘             │
│       │             │               │                      │
│  ┌────┴─────────────┴───────────────┴──────────────────┐  │
│  │                 ARCHITECTURE                         │  │
│  │  System design, plugins, themes, data, integrations │  │
│  │  (10 docs)                                          │  │
│  └────┬─────────────┬───────────────┬──────────────────┘  │
│       │             │               │                      │
│  ┌────┴────┐  ┌─────┴──────┐  ┌────┴──────────┐          │
│  │ DESIGN  │  │    SEO     │  │ MULTILINGUAL  │          │
│  │ SYSTEM  │  │  SYSTEM    │  │   SYSTEM      │          │
│  │ (10)    │  │  (9)       │  │   (7)         │          │
│  └────┬────┘  └─────┬──────┘  └────┬──────────┘          │
│       │             │               │                      │
│  ┌────┴─────────────┴───────────────┴──────────────────┐  │
│  │                 STANDARDS                            │  │
│  │  PHP, JS, CSS, Testing, DB, Docs, Files, Git        │  │
│  │  (10 docs)                                          │  │
│  └─────────────────────────────────────────────────────┘  │
└────────────────────────────────────────────────────────────┘
```

---

## Mandatory Decision Process

For every task, follow this sequence. Skipping steps is prohibited:

| Step | Action | Reference |
|------|--------|-----------|
| **1** | Load relevant governance files | This index |
| **2** | Identify required skills | [skills/](skills/) |
| **3** | Identify applicable rules | [rules/](rules/) |
| **4** | Identify correct workflow | [workflow/](workflow/) |
| **5** | Identify architectural constraints | [architecture/](architecture/) |
| **6** | Evaluate security impact | [rules/security-policies.md](rules/security-policies.md) |
| **7** | Evaluate performance impact | [skills/performance-optimization.md](skills/performance-optimization.md) |
| **8** | Evaluate scalability impact | [architecture/roadmap-phases.md](architecture/roadmap-phases.md) |
| **9** | Generate implementation plan | [workflow/development-lifecycle.md](workflow/development-lifecycle.md) |
| **10** | Generate code | All standards documents |

---

## Quick Reference by Role

### Architect
→ [architecture/system-overview.md](architecture/system-overview.md)  
→ [architecture/plugin-architecture.md](architecture/plugin-architecture.md)  
→ [architecture/roadmap-phases.md](architecture/roadmap-phases.md)  
→ [architecture/caching-strategy.md](architecture/caching-strategy.md)

### Senior Developer
→ [skills/plugin-development.md](skills/plugin-development.md)  
→ [skills/theme-development.md](skills/theme-development.md)  
→ [standards/php-standards.md](standards/php-standards.md)  
→ [standards/testing-standards.md](standards/testing-standards.md)

### Frontend Developer
→ [design-system/README.md](design-system/README.md)  
→ [standards/javascript-standards.md](standards/javascript-standards.md)  
→ [standards/css-standards.md](standards/css-standards.md)  
→ [design-system/accessibility.md](design-system/accessibility.md)

### DevOps
→ [skills/devops-deployment.md](skills/devops-deployment.md)  
→ [workflow/deployment-workflow.md](workflow/deployment-workflow.md)  
→ [workflow/incident-response.md](workflow/incident-response.md)

### Content / SEO
→ [seo/README.md](seo/README.md)  
→ [seo/content-strategy.md](seo/content-strategy.md)  
→ [multilingual/content-workflow.md](multilingual/content-workflow.md)

---

## File Inventory

| Domain | Path | Files | Description |
|--------|------|-------|-------------|
| **Skills** | [skills/](skills/) | 11 | Technical & domain competency requirements |
| **Rules** | [rules/](rules/) | 8 | Non-negotiable enforcement rules |
| **Workflow** | [workflow/](workflow/) | 7 | Operational processes & lifecycles |
| **Architecture** | [architecture/](architecture/) | 10 | System architecture & design |
| **Design System** | [design-system/](design-system/) | 10 | UI/UX visual language & components |
| **SEO System** | [seo/](seo/) | 9 | Search engine optimization strategy |
| **Multilingual** | [multilingual/](multilingual/) | 7 | i18n & l10n architecture |
| **Standards** | [standards/](standards/) | 10 | Code quality & development standards |
| **Documentation** | [documentation/](documentation/) | 1 | Documentation hub |
| **MASTER INDEX** | README.md | 1 | This file |
| **TOTAL** | | **74** | |

---

## Key Architecture Decisions (Summary)

1. **WordPress Monolith First** → Speed to market, proven CMS
2. **Custom Tables for Domain Data** → Relational integrity, performance
3. **API-First All Features** → Headless-ready, integration-ready
4. **Plugin Per Business Domain** → Independent development & deployment
5. **Tailwind + React for UI** → Modern, maintainable, performant
6. **WPML for Multilingual** → Enterprise translation management
7. **Redis + Page Cache + CDN** → Multi-layer caching
8. **Docker from Day One** → Consistent environments
9. **PHP 8.3+ with Strict Types** → Modern, type-safe codebase
10. **Mobile-First, WCAG 2.1 AA** → Accessible by design

---

## Phase Roadmap

| Phase | Version | Timeline | Deliverable |
|-------|---------|----------|-------------|
| **1** | v1.0.0 | Weeks 1–12 | Corporate Website (EN+TR) |
| **2** | v2.0.0 | Weeks 13–28 | Customer Portal |
| **3** | v3.0.0 | Weeks 29–44 | Supplier Portal |
| **4** | v4.0.0 | Weeks 45–60 | AI-Powered Platform |

---

> **"Governance files always win. Never bypass governance. Never create alternative standards. Never redefine existing architecture."**
>
> — EXIMERA NEXUS Master Prompt
