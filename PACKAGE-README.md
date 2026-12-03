# 📦 EXIMERA NEXUS — Complete WordPress Package

> **Premium Enterprise Supply Chain Management Theme + Plugins**
> Version 2.0.0 · WordPress 6.5+ · PHP 8.3+

A production-ready, installable WordPress package that recreates the EXIMERA NEXUS dark-premium enterprise design as a fully functional CMS-driven website with custom plugins and demo content.

---

## 📂 Package Contents

```
eximera-nexus-package/
│
├── 📦 eximera-nexus/                    ← THE THEME (zip & upload)
│   ├── style.css                        Theme header
│   ├── theme.json                       Block editor config
│   ├── functions.php                    Bootstrap (15 modular includes)
│   ├── header.php · footer.php          Dark premium layout
│   ├── front-page.php                   Full homepage (10 sections)
│   ├── index.php · single.php · page.php · 404.php
│   ├── inc/                             14 PHP modules
│   │   ├── setup.php · security.php · assets.php
│   │   ├── navigation.php · template-helpers.php
│   │   ├── custom-post-types.php · shortcodes.php
│   │   ├── ajax-handlers.php · theme-options.php
│   │   ├── seo-helpers.php · schema-markup.php
│   │   ├── multilingual.php · block-editor.php
│   │   └── api-endpoints.php
│   ├── template-parts/home/            8 homepage sections
│   │   ├── why.php · process.php · worldmap.php
│   │   ├── industries.php · case-studies.php
│   │   ├── blog.php · careers.php · lead-cta.php
│   ├── assets/
│   │   ├── css/  (main, header, footer, home, services,
│   │   │          countries, sectors, careers, responsive, fonts)
│   │   └── js/   (main, chatbot, animations, map)
│   └── languages/                      eximera-nexus.pot + tr_TR.po
│
├── 🔌 plugins/                          FOUR CUSTOM PLUGINS
│   ├── eximera-core/                    CPTs, taxonomies, REST API
│   ├── eximera-leads/                   Lead capture + DB + admin dashboard
│   ├── eximera-careers/                 Job meta + applications + dashboard
│   └── eximera-chat/                    Keyword chatbot + REST + settings
│
├── 📄 demo-content/                     DEMO IMPORT FILES (WXR)
│   ├── eximera-nexus-demo.xml           Pages, 10 services, 9 countries,
│   │                                    11 industries, 6 careers
│   ├── eximera-nexus-blog-cases.xml     10 blog posts + 6 case studies
│   └── eximera-nexus-bilingual.xml      Paired EN/TR pages (Hakkımızda,
│                                        İletişim, Gizlilik, Çerez…)
│
├── 📚 documentation/
│   └── INSTALLATION.md                  Step-by-step setup guide
│
├── build-package.sh                     One-command ZIP builder
└── README.md  (this file)
```

---

## 🚀 Quick Install (10 Minutes)

### Option A — Build ZIPs automatically
```bash
bash build-package.sh
# Produces dist-wordpress/ with all installable ZIPs
```

### Option B — Manual

**1. Install the Theme**
- Compress the `eximera-nexus/` folder → `eximera-nexus.zip`
- WordPress Admin → **Appearance → Themes → Add New → Upload Theme**
- Upload & **Activate**

**2. Install the 4 Plugins**
- Compress each folder in `plugins/` into its own ZIP
- **Plugins → Add New → Upload Plugin** for each
- Activate in this order: **Core → Leads → Careers → Chat**

**3. Import Demo Content**
- **Tools → Import → WordPress** (install importer if prompted)
- Import `demo-content/eximera-nexus-demo.xml`
- Then import `demo-content/eximera-nexus-blog-cases.xml`
- ✅ Check "Download and import file attachments"

**4. Configure Homepage**
- **Settings → Reading → Your homepage displays → A static page**
- Homepage: **Home**  ·  Posts page: create/select **Insights**

**5. Build Menus**
- **Appearance → Menus** → assign **Primary Navigation**
- Add: Services (parent + 10 children), Countries, Industries, Case Studies, Insights, Careers, About, Contact

**6. Theme Options**
- **Appearance → Customize** → set Company info, Contact, Social, Colors, Chatbot, Analytics

---

## ✨ What You Get

### Homepage (10 Animated Sections)
| # | Section | Features |
|---|---------|----------|
| 1 | **Hero** | Animated SVG supply-chain network, data packets, counter stats |
| 2 | **Services** | 10 glassmorphism cards (DB-driven or fallback) |
| 3 | **Why EXIMERA** | Sticky split layout, 6 feature cards, achievement stats |
| 4 | **Process** | 6-step horizontal-scroll timeline |
| 5 | **World Map** | SVG dot-map with pulsing country markers |
| 6 | **Industries** | 12-sector bento grid (featured tile) |
| 7 | **Case Studies** | DB-driven or 8 fallback, metric tiles |
| 8 | **Blog** | Latest 6 posts |
| 9 | **Careers** | DB-driven jobs + perks |
| 10 | **Lead CTA** | Working AJAX lead form → stored in DB |

### Custom Post Types (via theme + Core)
`service` · `country` · `industry` · `career` · `case_study`
+ taxonomies: `service_category`, `region`, `sector`, `department`

### Functional Plugins
- **Leads** — captures contact/quote/newsletter to `wp_eximera_leads`, admin dashboard with status pipeline (new → contacted → qualified → won/lost), REST endpoint
- **Careers** — job meta box (location/type/department), application storage `wp_eximera_applications`, admin review screen
- **Chat** — keyword-based assistant, REST `/eximera/v1/chat`, editable response library, `eximera_chat_reply` filter for future AI (Phase 4)

---

## 🎨 Design System

| Token | Value |
|-------|-------|
| Primary | `#2563EB` Electric Blue |
| Accent | `#F97316` Signal Orange |
| Background | `#070C1A` / `#0D1422` / `#040810` |
| Font | Inter (300–900) |
| Cards | Glassmorphism `rgba(255,255,255,0.03)` + blur |
| Motion | IntersectionObserver reveals, ease-out counters |

---

## ✅ Quality & Compliance

- **Responsive** — mobile-first, 5 breakpoints, 44px touch targets
- **Accessible** — skip link, ARIA, focus-visible, semantic HTML, reduced-motion
- **SEO-ready** — Open Graph, Twitter Cards, JSON-LD schema (Organization, Service, Article, Breadcrumb), hreflang, canonical, sitemaps
- **Translation-ready** — full gettext, EN + TR (.pot + .po included)
- **Secure** — nonces, sanitization, escaping, prepared SQL, login throttling, security headers, honeypot
- **Performant** — conditional asset loading, lazy images, deferred JS, no jQuery
- **Bilingual EN/TR — no external plugin** — custom `Eximera_I18n` engine: URL prefix routing (`/en/`, `/tr/`), `locale` switching, self-contained PHP translation dictionary, content pairing meta, hreflang, accessible switcher
- **Future-proof** — REST-first, plugin-modular, portal/SaaS-ready architecture

> **v2.1.0 changes:** Removed the chatbot widget from the theme (now a standalone plugin) and added the self-contained bilingual system.

---

## 🔧 Requirements

| Requirement | Minimum |
|-------------|---------|
| WordPress | 6.5+ |
| PHP | 8.3+ |
| MySQL / MariaDB | 8.0+ / 10.6+ |
| Recommended | Redis object cache, CDN |

---

## 📞 Support

**Email:** dev@eximeratrade.com · **Web:** https://eximeratrade.com

© 2026 EXIMERA TRADE. Proprietary license.
