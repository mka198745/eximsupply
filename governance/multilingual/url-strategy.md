# ML-006 — Language URL Strategy

> **Version:** 1.0.0

---

## 1. URL Pattern

```
Primary (English):  https://eximeratrade.com/en/{path}/
Turkish:            https://eximeratrade.com/tr/{path}/
Chinese:            https://eximeratrade.com/zh/{path}/       (Phase 2)
Arabic:             https://eximeratrade.com/ar/{path}/       (Phase 3)
```

### Root URL Behavior
```
https://eximeratrade.com/ → 302 redirect to browser-detected language
                         → Fallback to /en/ if no detection
```

## 2. WordPress Permalink Configuration

```
Settings → Permalinks → Custom Structure: /%postname%/

WPML → Languages → Language URL Format: "Different languages in directories"
    ☑ Use directory for default language (English → /en/)
    ☐ Use parameter (?lang=) for default language
```

## 3. URL Slug Translations

| English | Turkish | Chinese | Arabic |
|---------|---------|---------|--------|
| `/services/` | `/hizmetler/` | `/fuwu/` | `/khadamat/` |
| `/procurement-management/` | `/tedarik-yonetimi/` | `/caigou-guanli/` | `/idarat-al-mushtariyat/` |
| `/quality-inspection/` | `/kalite-denetimi/` | `/zhiliang-jiancha/` | `/taftish-al-jawda/` |
| `/about/` | `/hakkimizda/` | `/guanyu/` | `/an/` |
| `/contact/` | `/iletisim/` | `/lianxi/` | `/ittisal/` |
| `/insights/` | `/icerikler/` | `/jianjie/` | `/maqalat/` |

### Slug Translation Rules
- Translate for SEO (search engines index per language)
- Use hyphens, lowercase
- Keep short (3-5 words max)
- Include primary keyword for that language
- Consistent slug translation across related content

## 4. Hreflang Implementation (WordPress)

```php
// WPML auto-generates hreflang — verify output:
add_action( 'wp_head', function() {
    // WPML outputs these automatically:
    // <link rel="alternate" hreflang="en" href="https://eximeratrade.com/en/..." />
    // <link rel="alternate" hreflang="tr" href="https://eximeratrade.com/tr/..." />
    // <link rel="alternate" hreflang="x-default" href="https://eximeratrade.com/en/..." />
}, 1 );
```

### Manual Verification (for custom CPTs)
```php
// Ensure custom post types output hreflang
add_filter( 'wpml_hreflangs', function( array $hreflangs ): array {
    // Add custom hreflang logic if WPML doesn't cover it
    return $hreflangs;
} );
```

## 5. Language Switcher Configuration

### Header (Desktop)
```html
<div class="language-switcher">
  <button
    aria-expanded="false"
    aria-haspopup="true"
    aria-label="Select language"
  >
    <span class="current-language">EN</span>
    <svg aria-hidden="true">...</svg>
  </button>
  <ul role="menu" hidden>
    <li><a href="/en/..." lang="en" hreflang="en">English</a></li>
    <li><a href="/tr/..." lang="tr" hreflang="tr">Türkçe</a></li>
  </ul>
</div>
```

### Mobile
```html
<!-- Inside mobile menu, full language names -->
<a href="/en/..." lang="en" hreflang="en">English</a>
<a href="/tr/..." lang="tr" hreflang="tr">Türkçe</a>
```

### Footer
```html
<!-- Subtle language selector in footer -->
<select aria-label="Select language" onchange="window.location.href=this.value">
  <option value="/en/..." selected>English</option>
  <option value="/tr/...">Türkçe</option>
</select>
```

## 6. Language Detection & Redirection

```php
// WPML handles browser language detection
// Configure: WPML → Languages → Browser language redirect
// ☑ Enable (but with sensible fallback)

// Custom logic for special cases
function eximera_language_redirect(): void {
    // Don't redirect if user came from a search engine (SEO)
    $referer = $_SERVER['HTTP_REFERER'] ?? '';
    $search_engines = [ 'google.', 'bing.', 'yahoo.', 'baidu.', 'yandex.' ];
    
    foreach ( $search_engines as $se ) {
        if ( strpos( $referer, $se ) !== false ) {
            return; // Don't redirect — search engine sent them here
        }
    }
    
    // Don't redirect bots
    if ( eximera_is_bot() ) {
        return;
    }
    
    // Don't redirect if on a specific language URL already
    if ( eximera_has_language_prefix() ) {
        return;
    }
    
    // Redirect root URL to browser-detected language
    wp_redirect( eximera_get_browser_language_url(), 302 );
    exit;
}
```

## 7. XML Sitemap Per Language

```
https://eximeratrade.com/en/sitemap_index.xml
https://eximeratrade.com/tr/sitemap_index.xml
https://eximeratrade.com/zh/sitemap_index.xml (Phase 2)

// Submitted to GSC per language property
```

## 8. Language-Prefixed REST API

```
https://eximeratrade.com/wp-json/eximera/v1/services?lang=en
https://eximeratrade.com/wp-json/eximera/v1/services?lang=tr

// Or via Accept-Language header
// Or via URL prefix: /wp-json/eximera/v1/en/services
```

## 9. URL Strategy Checklist

- [ ] All languages use subdirectory (`/en/`, `/tr/`)
- [ ] Root URL redirects sensibly (browser detection, not forced)
- [ ] URL slugs translated per language
- [ ] hreflang implemented and bidirectional
- [ ] x-default set to English
- [ ] Language switcher accessible
- [ ] Search engines NOT redirected
- [ ] Bots NOT redirected
- [ ] Per-language sitemaps submitted to GSC
- [ ] No mixed-language URLs
