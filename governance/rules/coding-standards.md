# RL-001 — Coding Standards

> **Level:** L3 — Quality  
> **Enforcement:** Automated (PHPCS, ESLint, Stylelint)  
> **Version:** 1.0.0

---

## 1. PHP Standards

### 1.1 Baseline
- **WordPress Coding Standards** (`WordPress-Extra` ruleset)
- **PHP 8.1+** minimum version
- Declare `strict_types=1` in all custom plugin/theme files

### 1.2 Key Rules

```php
// ✅ CORRECT
function eximera_get_shipment( int $shipment_id ): ?Shipment {
    $shipment = wp_cache_get( "shipment_{$shipment_id}", 'eximera' );
    if ( false === $shipment ) {
        $shipment = $wpdb->get_row(
            $wpdb->prepare(
                "SELECT * FROM {$wpdb->prefix}eximera_shipments WHERE id = %d",
                $shipment_id
            )
        );
        wp_cache_set( "shipment_{$shipment_id}", $shipment, 'eximera', 300 );
    }
    return $shipment;
}

// ❌ INCORRECT
function getShipment($id) {
    global $wpdb;
    return $wpdb->get_row("SELECT * FROM wp_eximera_shipments WHERE id = $id");
}
```

### 1.3 Strictly Forbidden
- `extract()` — never
- `eval()` — never
- `$$var` (variable variables) — never
- `@` error suppression — only in documented edge cases
- Direct `$_GET`, `$_POST` access — use proper sanitization
- Direct SQL without `$wpdb->prepare()`
- `switch` without `default` case
- `else` after `return`

### 1.4 DocBlocks
Every function, class, and class method requires a complete DocBlock:
```php
/**
 * Retrieves shipment by ID with caching.
 *
 * @since 1.0.0
 * @param int $shipment_id The shipment ID.
 * @return Shipment|null Shipment object or null if not found.
 */
```

## 2. JavaScript Standards

### 2.1 Baseline
- **ESLint** with `@wordpress/eslint-plugin/recommended`
- ES6+ syntax
- `const` / `let` — never `var`
- Arrow functions for callbacks
- Template literals for string interpolation
- Async/await over raw promises

### 2.2 Module Pattern
```javascript
// ✅ CORRECT — named export
export const fetchShipments = async (filters) => { ... };

// ❌ INCORRECT — global scope pollution
var fetchShipments = function(filters) { ... };
```

## 3. CSS Standards

### 3.1 Baseline
- **Tailwind CSS** utility-first approach
- Custom CSS only for Tailwind-exceeding needs
- BEM naming for custom components: `.block__element--modifier`
- No `!important` except in utility layers
- Logical properties for RTL compatibility

### 3.2 Tailwind Configuration
```css
/* ✅ — Utility classes */
<button class="bg-primary-600 text-white px-6 py-3 rounded-lg hover:bg-primary-700">

/* ❌ — Inline styles */
<button style="background: #0066cc; color: white;">
```

## 4. Automated Enforcement

| Language | Tool | Config | Stage |
|----------|------|--------|-------|
| PHP | PHP_CodeSniffer | `phpcs.xml.dist` | Pre-commit + CI |
| JavaScript | ESLint | `.eslintrc.js` | Pre-commit + CI |
| CSS | Stylelint | `.stylelintrc` | CI |
| PHP Types | PHPStan | `phpstan.neon` | CI (Level 6) |
