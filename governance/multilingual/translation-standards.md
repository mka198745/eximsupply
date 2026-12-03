# ML-002 — Translation Standards

> **Version:** 1.0.0

---

## 1. Gettext Function Reference

| Function | Purpose | Example |
|----------|---------|---------|
| `__()` | Return translated string | `__( 'Submit', 'eximera-nexus' )` |
| `_e()` | Echo translated string | `_e( 'Submit', 'eximera-nexus' )` |
| `_x()` | Context-disambiguated | `_x( 'Post', 'verb', 'eximera-nexus' )` |
| `_n()` | Plural forms | `_n( '1 result', '%s results', $n, 'eximera-nexus' )` |
| `_nx()` | Plural + context | `_nx( '1 post', '%s posts', $n, 'noun', 'eximera-nexus' )` |
| `esc_html__()` | Return + escape HTML | `esc_html__( 'Title', 'eximera-nexus' )` |
| `esc_html_e()` | Echo + escape HTML | `esc_html_e( 'Title', 'eximera-nexus' )` |
| `esc_attr__()` | Return + escape attr | `esc_attr__( 'Value', 'eximera-nexus' )` |
| `esc_attr_e()` | Echo + escape attr | `esc_attr_e( 'Value', 'eximera-nexus' )` |

## 2. String Writing Rules

### ✅ Good Strings
```php
// Full sentence — translator understands context
__( 'Your shipment has been successfully booked.', 'eximera-core' );

// Context when ambiguous
_x( 'Book', 'verb — to reserve a shipment', 'eximera-core' );
_x( 'Book', 'noun — a publication', 'eximera-core' );

// Placeholders with sprintf() — NEVER split strings
printf(
    __( 'Your shipment %1$s is scheduled for delivery on %2$s.', 'eximera-core' ),
    $tracking_number,
    $delivery_date
);
```

### ❌ Bad Strings
```php
// Never split sentences
__( 'Your shipment', 'eximera-core' ) . ' ' . $tracking_number . ' ' . __( 'is scheduled', 'eximera-core' );

// Never concatenate translated strings
__( 'Page', 'eximera-nexus' ) . ' ' . $page_number . ' ' . __( 'of', 'eximera-nexus' ) . ' ' . $total_pages;

// Never include HTML in translatable strings (use placeholders)
__( '<strong>Warning:</strong> Your session will expire.', 'eximera-nexus' );
// Instead:
sprintf(
    __( '<strong>Warning:</strong> %s', 'eximera-nexus' ),
    __( 'Your session will expire.', 'eximera-nexus' )
);
```

## 3. POT File Management

### File Header
```
# Copyright (C) 2026 EXIMERA TRADE
# This file is distributed under the same license as the EXIMERA NEXUS theme.
msgid ""
msgstr ""
"Project-Id-Version: EXIMERA NEXUS 1.0.0\n"
"Report-Msgid-Bugs-To: https://eximeratrade.com/support\n"
"Last-Translator: EXIMERA TRADE <info@eximeratrade.com>\n"
"Language-Team: \n"
"MIME-Version: 1.0\n"
"Content-Type: text/plain; charset=UTF-8\n"
"Content-Transfer-Encoding: 8bit\n"
"X-Generator: WP-CLI\n"
```

### Update Workflow
```bash
# 1. Developer adds/changes strings in PHP/JS
# 2. Pre-commit hook: wp i18n make-pot → POT updated
# 3. POT changes committed with code
# 4. Translators update PO from new POT
# 5. PO files committed
# 6. CI compile: msgfmt → MO
```

## 4. Translation Quality Gates

| Gate | Tool | Threshold |
|------|------|-----------|
| String completeness | WPML Statistics | 100% translated |
| Missing gettext | `wp i18n make-pot` diff | 0 new strings |
| Placeholder mismatch | `msgfmt --check-format` | 0 errors |
| HTML in strings | Manual review | 0 occurrences |
| Concatenated strings | Manual review | 0 occurrences |
| Fuzzy translations | WPML/PO check | 0 fuzzy |

## 5. JavaScript Internationalization

```javascript
// wp.i18n (WordPress i18n JS)
import { __, _x, _n, sprintf } from '@wordpress/i18n';

const message = sprintf(
    __( 'Showing %1$s of %2$s shipments', 'eximera-core' ),
    displayedCount,
    totalCount
);

const label = _x( 'Track', 'verb — track a shipment', 'eximera-core' );
```

### JS POT Extraction
```json
// package.json
{
  "scripts": {
    "i18n:extract": "wp i18n make-pot . languages/eximera-nexus-js.pot --include=\"src/\""
  }
}
```

## 6. Translation Memory

- All translations stored in WPML Translation Memory
- Reuse across phases (Phase 1 translations reused in Phase 2)
- Glossary maintained for supply chain terms:
  - `shipment` → `gönderi` (tr), `envío` (es), `شحنة` (ar)
  - `procurement` → `tedarik` (tr), `adquisición` (es)
  - `inspection` → `denetim` (tr), `inspección` (es)

## 7. Translator Guidelines

- Maintain tone: professional, clear, supply chain domain-aware
- Keep length similar (±30%) for UI strings
- Preserve placeholders (%1$s, %2$d) exactly
- Translate meaning, not words (idiomatic translation)
- When in doubt, add translator comment via `/* translators: */`
