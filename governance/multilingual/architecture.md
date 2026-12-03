# ML-001 — Multilingual Architecture

> **Version:** 1.0.0

---

## 1. Architecture Decision: WPML over Polylang

| Criteria | WPML | Polylang | Winner |
|----------|------|----------|--------|
| String translation | Built-in String Translation module | Limited (requires companion) | WPML |
| Translation management | Professional workflow, TM integration | Manual only | WPML |
| E-commerce (future) | WooCommerce Multilingual | Partial | WPML |
| SEO | Deep Yoast integration | Partial via add-on | WPML |
| Support | Premium, enterprise SLAs | Community + limited premium | WPML |
| Multisite | Full support | Full support | Tie |
| Cost | Licensed (per site/year) | Free/Premium | Polylang |

**Decision: WPML for enterprise requirements.** Budget approved for CMS plan ($99/year).

## 2. System Architecture

```
┌──────────────────────────────────────────────────┐
│              WordPress Core                        │
│                                                    │
│  ┌──────────┐  ┌──────────┐  ┌───────────────┐   │
│  │  WPML    │  │  Yoast   │  │  eximera-core  │   │
│  │  CMS     │  │  SEO     │  │  (custom)      │   │
│  └────┬─────┘  └────┬─────┘  └───────┬───────┘   │
│       │             │               │             │
│       ▼             ▼               ▼             │
│  ┌───────────────────────────────────────────┐    │
│  │          Integration Layer                 │    │
│  │  - Hreflang synchronization               │    │
│  │  - Language-specific sitemaps             │    │
│  │  - Custom post type translation           │    │
│  │  - REST API locale handling               │    │
│  └───────────────────────────────────────────┘    │
└──────────────────────────────────────────────────┘
```

## 3. Translation Modes (Per Content Type)

| Content Type | Translation Mode | Rationale |
|-------------|-----------------|-----------|
| Pages | "Translate Independently" | Different content per language |
| Services CPT | "Translate Independently" | Unique SEO per language |
| Blog Posts | "Translate Independently" | Editorial control |
| Case Studies | "Translate Independently" | Market-specific examples |
| Theme Strings | Gettext (PO/MO) | Developer workflow |
| Plugin Strings | Gettext (PO/MO) | Developer workflow |
| Menus | WPML Menu Sync | Automatic sync |
| Widgets | WPML Widget Translation | Per-language widgets |
| Options | WPML String Translation | Admin-configurable |

## 4. Gettext Implementation

### 4.1 Theme Text Domain
```php
// functions.php
function eximera_nexus_load_textdomain(): void {
    load_theme_textdomain( 
        'eximera-nexus', 
        get_template_directory() . '/languages' 
    );
}
add_action( 'after_setup_theme', 'eximera_nexus_load_textdomain' );
```

### 4.2 Plugin Text Domain (per plugin)
```php
// eximera-core/plugin.php
load_plugin_textdomain( 
    'eximera-core', 
    false, 
    dirname( plugin_basename( __FILE__ ) ) . '/languages' 
);
```

### 4.3 String Usage
```php
// ✅ Correct — with text domain
__( 'Supply Chain Management', 'eximera-nexus' );
_e( 'Get a Quote', 'eximera-nexus' );
_x( 'Shipment', 'noun', 'eximera-core' );
_n( '%s shipment', '%s shipments', $count, 'eximera-core' );
esc_html__( 'Read More', 'eximera-nexus' );

// ❌ Wrong — no text domain, hardcoded
echo 'Supply Chain Management';
echo "Get a Quote";
```

## 5. REST API Localization

```php
// Accept language via header or query param
add_action( 'rest_api_init', function() {
    // Determine locale from Accept-Language header or ?lang= parameter
    $locale = eximera_determine_api_locale();
    
    if ( $locale ) {
        switch_to_locale( $locale );
    }
} );

function eximera_determine_api_locale(): ?string {
    // Check query parameter first
    if ( isset( $_GET['lang'] ) ) {
        return sanitize_text_field( $_GET['lang'] );
    }
    
    // Fall back to Accept-Language header
    $header = $_SERVER['HTTP_ACCEPT_LANGUAGE'] ?? '';
    // Parse and return best match
    return eximera_best_locale_match( $header );
}
```

## 6. Language Detection Flow

```
User Requests URL
    │
    ▼
Check URL Path → /en/... or /tr/...  → Use that language
    │ (no language in URL)
    ▼
Check Cookie → eximera_lang cookie  → Use that language
    │ (no cookie)
    ▼
Check Accept-Language header  → Use best match
    │ (no match)
    ▼
Fallback to English (default)
```

## 7. Developer Commands

```bash
# Extract all translatable strings from theme
wp i18n make-pot wp-content/themes/eximera-nexus \
  wp-content/themes/eximera-nexus/languages/eximera-nexus.pot

# Extract all translatable strings from plugin
wp i18n make-pot wp-content/plugins/eximera-core \
  wp-content/plugins/eximera-core/languages/eximera-core.pot

# Create PO file from POT
msginit -i eximera-nexus.pot -o eximera-nexus-tr.po -l tr

# Compile PO to MO
msgfmt -o eximera-nexus-tr.mo eximera-nexus-tr.po
```

## 8. CI Integration

```yaml
# .github/workflows/i18n-check.yml
i18n-check:
  runs-on: ubuntu-latest
  steps:
    - run: wp i18n make-pot . languages/eximera-nexus.pot
    - run: |
        # Fail if POT file changed (new strings not extracted)
        git diff --exit-code languages/eximera-nexus.pot
```
