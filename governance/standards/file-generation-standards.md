# DEV-006 — File Generation Standards

> **Version:** 1.0.0

---

## 1. File Creation Rules

### Before Creating Any File
1. ✅ Verify file doesn't already exist
2. ✅ Check governance for existing template/convention
3. ✅ Determine correct directory per architecture
4. ✅ Verify dependencies exist or are being created
5. ✅ Assign version `@since` tag
6. ✅ Write DocBlock with purpose, dependencies, security notes

### Never
- ❌ Generate placeholder/pseudo code
- ❌ Generate TODO comments without ticket links
- ❌ Generate unrelated files
- ❌ Generate files outside architecture structure
- ❌ Bypass naming conventions

## 2. File Naming

### PHP Files
```
class-eximera-shipment.php          # Class definition
interface-eximera-trackable.php     # Interface
trait-eximera-logger.php            # Trait
abstract-eximera-importer.php       # Abstract class
enum-shipment-status.php            # Enum (PHP 8.1+)
functions-helpers.php               # Function collection
```

### TypeScript/React Files
```
shipment-tracker.tsx                # Component: kebab-case
use-eximera-api.ts                  # Hook: use- prefix
cn.ts                               # Utility: short name
shipment.ts                         # Type definitions
```

### Template Files (WordPress)
```
single-eximera_shipment.php         # Post type singular
archive-eximera_shipment.php        # Post type archive
taxonomy-eximera_region.php         # Taxonomy template
template-services.php               # Page template
```

## 3. File Header Template — PHP

```php
<?php
/**
 * {File Purpose}
 *
 * {Brief description of what this file contains and why it exists.}
 *
 * @since      1.0.0
 * @package    Eximera\{Module}
 * @subpackage {Submodule}
 *
 * @dependency Eximera\Core\AbstractService
 * @dependency WordPress 6.5+
 *
 * @security   {Any security considerations}
 */
declare(strict_types=1);

namespace Eximera\{Module}\{Submodule};

// No closing PHP tag — prevent accidental whitespace output
```

## 4. File Header Template — TypeScript

```typescript
/**
 * {File Purpose}
 *
 * {Brief description}
 *
 * @since 1.0.0
 * @package Eximera\{Module}
 * @dependency React 18+
 */
```

## 5. File Generation Order

When generating files for a feature, follow dependency order:

```
1. Interfaces / Contracts
2. Enums / Constants
3. DTOs / Value Objects
4. Exceptions
5. Models / Entities
6. Repository / Data Access
7. Services / Business Logic
8. Controllers / API Endpoints
9. Components / UI
10. Tests (alongside or immediately after each file)
```

## 6. File Structure — Plugin

```
eximera-{module}/
├── plugin.php                     # Must have WordPress plugin header
├── composer.json                  # Must declare dependencies
├── readme.txt                     # Must follow WordPress readme standard
├── changelog.md                   # Must follow Keep a Changelog
├── LICENSE                        # Proprietary
│
├── src/                           # PSR-4 namespace root
│   ├── Controllers/
│   ├── Models/
│   ├── Services/
│   ├── Repositories/
│   ├── DTOs/
│   ├── Exceptions/
│   ├── Interfaces/
│   ├── Validators/
│   └── Middleware/
│
├── inc/                           # WordPress hooks, CPTs, taxonomies
├── templates/                     # Template overrides
├── assets/                        # Build source
├── languages/                     # PO/MO files
└── tests/                         # PHPUnit tests
```

## 7. File Structure — Theme

```
eximera-nexus/
├── style.css                      # Theme header only
├── theme.json                     # Must follow WordPress schema
├── functions.php                  # Bootstrap (thin)
├── screenshot.png                 # 1200×900px
│
├── inc/                           # PHP includes
├── src/                           # Frontend source
│   ├── js/
│   │   ├── app.ts
│   │   ├── components/
│   │   ├── hooks/
│   │   └── utils/
│   └── css/
│       └── tailwind.css
│
├── templates/                     # Block templates (FSE)
├── parts/                         # Template parts (FSE)
├── patterns/                      # Block patterns
├── languages/                     # Translations
├── dist/                          # Built assets (not committed)
├── vite.config.ts
├── tailwind.config.ts
├── postcss.config.js
├── tsconfig.json
└── package.json
```

## 8. File Size Limits

| File Type | Max Lines | Rationale |
|-----------|-----------|-----------|
| PHP Class | 300 | Single responsibility — refactor if larger |
| React Component | 250 | Split into sub-components |
| CSS/SCSS file | 200 | Modular CSS |
| Configuration | N/A | As needed |
| Test file | 500 | Per-class testing |
| Template file | 150 | Logic in PHP, not templates |

## 9. Quality Gates Per File

- [ ] Correct directory per architecture
- [ ] Correct naming per conventions
- [ ] Complete file header with @since, @package, @dependency, @security
- [ ] `declare(strict_types=1)` for PHP
- [ ] All imports at top, organized
- [ ] No dead code, no commented-out code
- [ ] No `var_dump()`, `console.log()`, `error_log()`
- [ ] File ends with single blank line
- [ ] For PHP: no closing `?>` tag
