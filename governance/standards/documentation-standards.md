# DEV-005 — Documentation Standards

> **Version:** 1.0.0

---

## 1. Documentation Layers

```
┌────────────────────────────────┐
│  ARCHITECTURE DOCS             │  ← governance/architecture/
│  System design, decisions, ADR │
├────────────────────────────────┤
│  API DOCS                      │  ← OpenAPI + WP REST schema
│  Endpoints, params, responses  │
├────────────────────────────────┤
│  CODE DOCS (PHPDoc/JSDoc)     │  ← Inline in source
│  Classes, methods, params      │
├────────────────────────────────┤
│  USER DOCS                     │  ← WordPress admin
│  Editor guides, how-to         │
├────────────────────────────────┤
│  READMEs                       │  ← Per repo/plugin/theme
│  Quick start, setup, usage     │
└────────────────────────────────┘
```

## 2. PHPDoc Standards

### 2.1 Class DocBlock
```php
/**
 * Manages procurement workflows including RFQ creation, bid collection,
 * and purchase order generation.
 *
 * @since      1.0.0
 * @package    Eximera\Procurement
 * @subpackage Services
 * @author     EXIMERA TRADE Development Team
 * @license    Proprietary
 *
 * @see        \Eximera\Procurement\Models\PurchaseOrder
 * @see        \Eximera\Procurement\Interfaces\ProcurementServiceInterface
 */
final class ProcurementService implements ProcurementServiceInterface {
```

### 2.2 Method DocBlock
```php
/**
 * Creates a new purchase order from an accepted quotation.
 *
 * Example usage:
 * ```php
 * $po = $service->create_from_quotation(
 *     quotation_id: 456,
 *     buyer_notes: 'Please expedite delivery.'
 * );
 * ```
 *
 * @since 1.0.0
 *
 * @param int    $quotation_id  ID of the accepted quotation.
 * @param string $buyer_notes   Optional notes from the buyer.
 *
 * @return PurchaseOrder       The created purchase order.
 *
 * @throws QuotationNotFoundException  If quotation ID is invalid.
 * @throws QuotationNotAcceptedException If quotation not in accepted state.
 * @throws PurchaseOrderException       If PO creation fails.
 */
public function create_from_quotation( int $quotation_id, string $buyer_notes = '' ): PurchaseOrder {
```

### 2.3 Property DocBlock
```php
/**
 * Maximum number of retry attempts for external API calls.
 *
 * @since 1.0.0
 * @var int
 */
private const MAX_RETRY_ATTEMPTS = 3;
```

## 3. Inline Documentation Rules

### ✅ Good Comments — Explain WHY
```php
// Cache for 5 minutes — carrier rate API has rate limit of 100 req/min
$cached = wp_cache_get( $cache_key, 'eximera_rates' );

// POST not GET because this triggers a rate quote transaction
$response = wp_remote_post( $endpoint, $args );
```

### ❌ Bad Comments — Explain WHAT
```php
// Get from cache  ← useless — the code already says this
$cached = wp_cache_get( $cache_key, 'eximera_rates' );

// Make a POST request  ← useless
$response = wp_remote_post( $endpoint, $args );
```

### ❌ Zombie Code
```php
// Old implementation — keep for reference
// function old_tracker() { ... }

// TODO: fix this later  ← without ticket reference
```

## 4. JSDoc Standards

```typescript
/**
 * Calculates the estimated time of arrival based on shipment route and mode.
 *
 * @param origin       Origin port code (ISO 6346).
 * @param destination  Destination port code (ISO 6346).
 * @param mode         Transport mode ('sea', 'air', 'road', 'rail').
 * @param departDate   Date of departure.
 *
 * @returns Estimated arrival date, or null if route data unavailable.
 *
 * @example
 * ```typescript
 * const eta = calculateETA('CNSHA', 'NLRTM', 'sea', new Date('2026-01-20'));
 * console.log(eta); // 2026-02-20
 * ```
 */
export function calculateETA(
  origin: string,
  destination: string,
  mode: TransportMode,
  departDate: Date,
): Date | null {
```

## 5. README Template (Per Plugin)

```markdown
# EXIMERA {Module}

**Version:** 1.0.0
**Requires PHP:** 8.3+
**Requires Plugins:** eximera-core

## Description

Brief description of what this plugin does in the EXIMERA ecosystem.

## Installation

```bash
composer require eximera/{module}
wp plugin activate eximera-{module}
```

## Usage

### For Developers

```php
use Eximera\{Module}\Services\{ServiceName};

$service = eximera_container()->get( {ServiceName}::class );
$result = $service->do_something();
```

### REST API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/eximera/v1/{resource}` | List resources |
| POST | `/eximera/v1/{resource}` | Create resource |

## Hooks

### Actions

- `eximera/{module}/created` — Fires when a resource is created.
- `eximera/{module}/updated` — Fires when a resource is updated.

### Filters

- `eximera/{module}/default_ttl` — Filter the default cache TTL.

## Development

```bash
composer install
composer test
composer lint
```

## Changelog

See [CHANGELOG.md](CHANGELOG.md)
```

## 6. API Documentation

```php
// REST API endpoints document themselves via schema
register_rest_route( 'eximera/v1', '/shipments', [
    'methods'  => 'GET',
    'callback' => [ $this, 'get_shipments' ],
    'permission_callback' => [ $this, 'check_read_permission' ],
    'args' => [
        'status' => [
            'description'       => 'Filter by shipment status.',
            'type'              => 'string',
            'enum'              => ShipmentStatus::values(),
            'default'           => 'all',
            'sanitize_callback' => 'sanitize_text_field',
        ],
        'per_page' => [
            'description' => 'Number of results per page.',
            'type'        => 'integer',
            'default'     => 20,
            'minimum'     => 1,
            'maximum'     => 100,
        ],
    ],
] );
```
