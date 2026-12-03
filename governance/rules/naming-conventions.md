# RL-002 — Naming Conventions

> **Level:** L3 — Quality  
> **Enforcement:** Automated + Review  
> **Version:** 1.0.0

---

## 1. General Principles

- **Readability over brevity** — names should tell intent
- **Consistency across stack** — same concept, same name
- **No abbreviations** — unless universally recognized (URL, ID, API)
- **No Hungarian notation** — no `strName`, `arrData`
- **No type prefixes for classes** — no `CUser`, `TOrder`

## 2. PHP Naming

### 2.1 Files
```
class-eximera-shipment.php     # Class file
interface-eximera-trackable.php # Interface file
trait-eximera-logger.php       # Trait file
functions-helpers.php          # Functions file
```

### 2.2 Namespaces
```php
namespace Eximera\Procurement;      // Vendor\Module
namespace Eximera\Logistics\Carrier; // Vendor\Module\Submodule
```

### 2.3 Classes & Interfaces
```php
class ShipmentController {}          // PascalCase
class Shipment_Model {}              // PascalCase with underscore for WordPress compatibility
interface TrackableInterface {}      // PascalCase + Interface suffix
trait LoggerTrait {}                 // PascalCase + Trait suffix
abstract class AbstractImporter {}   // PascalCase + Abstract prefix
```

### 2.4 Functions
```php
function eximera_get_shipment()      // snake_case, prefixed with eximera_
function eximera_calculate_insurance_premium()
function eximera_validate_hs_code()
```

### 2.5 Hooks
```php
// Actions: eximera/{resource}/{action}
do_action( 'eximera/shipment/created', $shipment_id, $shipment_data );
do_action( 'eximera/shipment/status_changed', $shipment_id, $old_status, $new_status );

// Filters: eximera/{resource}/{property}
apply_filters( 'eximera/shipment/tracking_url', $url, $carrier, $tracking_number );
apply_filters( 'eximera/insurance/premium_rate', $rate, $cargo_value, $route );
```

### 2.6 Database Tables
```
{$prefix}eximera_shipments          // {prefix}eximera_{plural_noun}
{$prefix}eximera_shipment_milestones
{$prefix}eximera_inspection_items
```

### 2.7 Post Types & Taxonomies
```
Post Type: eximera_shipment         // eximera_{singular_noun}
Taxonomy: eximera_shipment_status   // eximera_{post_type}_{classification}
Taxonomy: eximera_product_category
```

## 3. JavaScript/TypeScript

```typescript
// Files: kebab-case
shipment-tracker.ts
customs-declaration-form.tsx

// Components: PascalCase
<ShipmentTracker />
<CustomsDeclarationForm />

// Functions/Variables: camelCase
const fetchShipment = async () => { ... }
const shipmentId = 12345;

// Constants: UPPER_SNAKE_CASE
const MAX_RETRY_ATTEMPTS = 3;
const API_BASE_URL = '/wp-json/eximera/v1';

// CSS classes (custom): block__element--modifier
.shipment-card {}
.shipment-card__tracking-number {}
.shipment-card--delayed {}
```

## 4. WordPress Options & Meta Keys

```
Options: eximera_{module}_{setting}
eximera_logistics_default_carrier
eximera_insurance_default_coverage

Post Meta: _eximera_{field}
_eximera_shipment_tracking_number
_eximera_inspection_aql_level

User Meta: eximera_{field}
eximera_company_name
eximera_trade_license_number
```

## 5. Git Naming

```
Branches:
feature/exim-123-add-shipment-tracking      // feature/{ticket}-{brief}
bugfix/exim-456-fix-inspection-audit-log
hotfix/exim-789-critical-security-patch
release/v1.2.0

Commits: Conventional Commits
feat(logistics): add real-time shipment tracking
fix(inspection): correct AQL level calculation
docs(api): document shipment endpoint
chore(deps): update WordPress to 6.5
security(auth): patch JWT token validation
```
