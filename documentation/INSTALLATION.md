# EXIMERA NEXUS — Installation Guide

**Version:** 1.0.0  
**Theme:** Eximera Nexus  
**Company:** EXIMERA TRADE  
**Requires:** WordPress 6.5+ | PHP 8.3+

---

## Quick Install (5 Minutes)

### 1. Install Theme
1. Zip the `eximera-nexus/` folder
2. Go to **Appearance → Themes → Add New → Upload Theme**
3. Upload the ZIP and click **Activate**

### 2. Install Required Plugins
1. Go to **Plugins → Add New → Upload Plugin**
2. Upload `plugins/eximera-core/eximera-core.zip`
3. Activate **EXIMERA Core**

### 3. Import Demo Content
1. Go to **Tools → Import**
2. Choose **WordPress** (install WordPress Importer if needed)
3. Upload `demo-content/eximera-nexus-demo.xml`
4. Check **"Download and import file attachments"**
5. Click **Submit**

### 4. Configure Homepage
1. Go to **Settings → Reading**
2. Set "Your homepage displays" to **A static page**
3. Set Homepage to **"Home"** (the theme's `front-page.php` renders all 10 sections automatically — no page template selection needed)
4. Set Posts page to **"Insights"**
5. Click **Save Changes**

> The dark-premium homepage is rendered by `front-page.php` + `template-parts/home/*`. It works with demo content (DB-driven) and also shows rich fallback content before import.

### 4b. Import Blog & Case Studies
After the main demo import, also import `demo-content/eximera-nexus-blog-cases.xml`
(10 blog articles + 6 case studies).

### 5. Set Up Navigation
1. Go to **Appearance → Menus**
2. Create a menu and assign to **Primary Navigation**
3. Add: Home, Services (with child service pages), Countries, Industries, Case Studies, Insights, Careers, About, Contact
4. Create a **Footer Navigation** menu
5. Create a **Services Menu** with all 10 service pages

### 6. Configure Theme Options
1. Go to **Appearance → Customize**
2. Set your Company Information, Contact details, Social Media URLs
3. Configure Chatbot settings (enable/disable, welcome message)
4. Adjust colors if needed
5. Set Google Analytics ID

---

## File Structure

```
eximera-nexus/
├── style.css              # Theme header
├── functions.php          # Bootstrap
├── header.php             # Site header
├── footer.php             # Site footer
├── index.php              # Blog/Archive
├── page.php               # Default page
├── single.php             # Blog single
├── 404.php                # Not found
├── screenshot.png         # Theme preview
│
├── inc/                   # PHP includes (15 files)
│   ├── setup.php
│   ├── security.php
│   ├── assets.php
│   ├── navigation.php
│   ├── template-helpers.php
│   ├── block-editor.php
│   ├── ajax-handlers.php
│   ├── theme-options.php
│   ├── multilingual.php
│   ├── seo-helpers.php
│   ├── schema-markup.php
│   ├── custom-post-types.php
│   ├── shortcodes.php
│   ├── api-endpoints.php
│   └── demo-import.php
│
├── templates/             # Page templates
│   └── home.php           # Full homepage
│
├── assets/                # Frontend assets
│   ├── css/               # 10 stylesheets
│   ├── js/                # 4 scripts
│   ├── images/            # Theme images
│   └── fonts/             # Web fonts
│
├── languages/             # Translations
│   └── eximera-nexus.pot
│
└── template-parts/        # Reusable parts
```

---

## Post Types (Registered by eximera-core)

| CPT | Slug | Archive | Purpose |
|-----|------|---------|---------|
| Service | `/services/` | Services archive | 10 service pages |
| Country | `/countries/` | Countries archive | 9 country SEO pages |
| Industry | `/industries/` | Industries archive | 12 industry pages |
| Career | `/careers/` | Careers archive | 6 job listings |
| Case Study | `/case-studies/` | Case studies archive | Success stories |

---

## Shortcodes

| Shortcode | Usage |
|-----------|-------|
| `[eximera_contact]` | Contact form with validation |
| `[eximera_services]` | Services grid (customizable count) |
| `[eximera_lead]` | Lead capture form |

---

## REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/wp-json/eximera/v1/services` | List services |
| GET | `/wp-json/eximera/v1/countries` | List countries |
| GET | `/wp-json/eximera/v1/industries` | List industries |
| GET | `/wp-json/eximera/v1/careers` | List open positions |
| POST | `/wp-json/eximera/v1/chat` | Chatbot interaction |

---

## Bilingual Setup (EN / TR — no external plugin)

The theme ships with a **self-contained bilingual engine** (`inc/multilingual.php`).
No WPML or Polylang is required.

**URL structure (subdirectory routing):**
```
https://eximeratrade.com/en/   → English homepage
https://eximeratrade.com/tr/   → Türkçe ana sayfa
https://eximeratrade.com/en/about/
https://eximeratrade.com/tr/hakkimizda/
```
The bare site root `/` 302-redirects to the visitor's preferred language
(detected from the browser, with a `eximera_lang` cookie override).

**How it works**
- `lang` query var + rewrite rules route `/en/...` and `/tr/...`.
- The `locale` filter switches `get_locale()` to `en_US` / `tr_TR`.
- All theme UI strings translate through a PHP dictionary
  (`inc/i18n-strings.php`) via the `gettext` filter — no `.mo` files needed.
- Each post/page/CPT carries `_eximera_lang` (language) and
  `_eximera_group` (translation pairing) meta, editable via the
  **Language** meta box in the editor and visible as a column in list tables.
- Permalinks are auto-prefixed with the content's own language.
- `hreflang` + `x-default` tags and an accessible language switcher are
  generated automatically.

**Setup steps**
1. After activating the theme, go to **Settings → Permalinks → Save** once to
   flush rewrite rules (also runs automatically on theme activation).
2. Set a static front page (**Settings → Reading**).
3. Import the bilingual demo: `demo-content/eximera-nexus-bilingual.xml`
   (paired EN/TR pages).
4. For each piece of content, assign its **Language** in the editor and use the
   same **Translation group** value on translated versions to link them.

> Default language is English. Turkish-locale visitors are auto-routed to `/tr/`.
> Chatbot widget has been removed from the theme; it is available as the
> standalone **eximera-chat** plugin if desired.

---

## Performance Checklist

- [ ] Install Redis Object Cache plugin
- [ ] Configure CDN (Cloudflare recommended)
- [ ] Enable PHP OPcache
- [ ] Set up page caching (Nginx FastCGI or WP Rocket)
- [ ] Run Lighthouse audit (target >95 Performance)

---

## Support

For installation support or custom development:  
**Email:** dev@eximeratrade.com  
**Website:** https://eximeratrade.com
