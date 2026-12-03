# DEV-001 — PHP Development Standards

> **Version:** 1.0.0

---

## 1. PHP Version: 8.3+

### Required Features
- Typed properties (`public readonly int $id`)
- Enums (`enum ShipmentStatus: string`)
- `match()` expressions
- Named arguments
- Constructor property promotion
- `readonly` classes (8.2+)
- `null`, `true`, `false` standalone types (8.2+)

### Forbidden Legacy Patterns
```php
// ❌ Old-style
var $property;                    // Use public/protected/private
class Status { const PENDING = 1; }  // Use enum
$result = $obj->method();        // Use named arguments for clarity

// ✅ Modern
public readonly int $id;
enum ShipmentStatus: string { case PENDING = 'pending'; }
$result = $obj->method( timeout: 15, retries: 3 );
```

## 2. PSR-12 + WordPress Coding Standards

```php
<?php
declare(strict_types=1); // Always at top

namespace Eximera\Logistics; // PSR-4 namespace

use Eximera\Core\AbstractService;
use WP_Error;

/**
 * Handles shipment tracking operations.
 *
 * @since 1.0.0
 * @package Eximera\Logistics
 */
final class ShipmentTracker extends AbstractService {
    
    /**
     * Retrieves tracking information for a shipment.
     *
     * @since 1.0.0
     *
     * @param int    $shipment_id      The shipment ID.
     * @param string $tracking_number  The carrier tracking number.
     * @return ShipmentTracking|null Tracking data, or null if not found.
     */
    public function get_tracking( int $shipment_id, string $tracking_number ): ?ShipmentTracking {
        // Single space after control structure keyword
        if ( ! $tracking_number ) {
            return null;
        }
        
        // Use match() for pattern matching
        $carrier = match ( true ) {
            str_starts_with( $tracking_number, 'DHL' ) => 'dhl',
            str_starts_with( $tracking_number, '1Z' )  => 'ups',
            default                                      => 'unknown',
        };
        
        return $this->fetch_from_carrier( $carrier, $tracking_number );
    }
    
    /**
     * Fetches tracking from carrier API.
     *
     * @param string $carrier          Carrier slug.
     * @param string $tracking_number  Tracking number.
     * @return ShipmentTracking
     * @throws CarrierApiException     When API request fails.
     */
    private function fetch_from_carrier( string $carrier, string $tracking_number ): ShipmentTracking {
        $adapter = CarrierFactory::create( $carrier );
        
        if ( ! $adapter ) {
            throw new CarrierApiException(
                sprintf( 'Unknown carrier: %s', $carrier )
            );
        }
        
        return $adapter->fetch( tracking_number: $tracking_number );
    }
}
```

## 3. SOLID Principles

### Single Responsibility
```php
// ❌ One class does too much
class ShipmentManager {
    public function create_shipment() { /* ... */ }
    public function send_email() { /* ... */ }
    public function generate_pdf() { /* ... */ }
    public function log_to_database() { /* ... */ }
}

// ✅ Each class has one reason to change
class ShipmentCreator { /* ... */ }
class ShipmentEmailNotifier { /* ... */ }
class ShipmentPdfGenerator { /* ... */ }
class ShipmentLogger { /* ... */ }
```

### Open/Closed
```php
// ✅ Open for extension via interface, closed for modification
interface CarrierInterface {
    public function get_rates( ShipmentRequest $request ): array;
}

class DhlCarrier implements CarrierInterface { /* ... */ }
class FedexCarrier implements CarrierInterface { /* ... */ }
// New carrier? Add new class — don't modify existing code.
```

### Liskov Substitution
```php
// ✅ Subtypes must be substitutable for base types
// ❌ Don't throw exceptions not declared in parent
// ❌ Don't strengthen preconditions
// ❌ Don't weaken postconditions
```

### Interface Segregation
```php
// ❌ Fat interface
interface ShipmentServiceInterface {
    public function create();
    public function track();
    public function cancel();
    public function insure();
    public function invoice();
}

// ✅ Segregated interfaces
interface ShipmentCreatable { public function create(): Shipment; }
interface ShipmentTrackable { public function track(): Tracking; }
interface ShipmentCancelable { public function cancel(): bool; }
```

### Dependency Inversion
```php
// ❌ High-level depends on low-level
class ShipmentService {
    public function __construct() {
        $this->db = new DhlDatabaseConnection(); // Concrete dependency
    }
}

// ✅ Both depend on abstractions
class ShipmentService {
    public function __construct(
        private readonly DatabaseInterface $db,
        private readonly LoggerInterface $logger,
    ) {}
}
```

## 4. Namespace Convention

```
Vendor:     Eximera
Module:     Core | Procurement | Logistics | Inspection | Customs | Warehouse | Insurance | Ai

Eximera\Core\Controllers\ShipmentController
Eximera\Logistics\Services\ShipmentTracker
Eximera\Procurement\Models\PurchaseOrder
Eximera\Inspection\Validators\InspectionReportValidator
```

## 5. Type Safety

```php
// ✅ Always declare types
function get_shipment( int $id ): ?Shipment { /* ... */ }

// ✅ Always declare return types (including void)
function process(): void { /* ... */ }

// ✅ Use nullable types
function find_by_tracking( string $tracking ): ?Shipment { /* ... */ }

// ✅ Use union types
function get_data(): array|WP_Error { /* ... */ }

// ✅ Use intersection types (8.1+)
function process( Countable&Iterator $items ): void { /* ... */ }
```

## 6. Error Handling

```php
// ✅ Throw domain-specific exceptions
throw new ShipmentNotFoundException(
    sprintf( 'Shipment #%d not found.', $shipment_id ),
    404
);

// ✅ Use WP_Error for WordPress-facing errors
return new WP_Error(
    'shipment_not_found',
    __( 'Shipment not found.', 'eximera-logistics' ),
    [ 'shipment_id' => $shipment_id ]
);

// ✅ Try-catch at boundaries (API controllers, integration adapters)
try {
    $tracking = $tracker->fetch( $shipment_id );
    return new WP_REST_Response( $tracking->to_array() );
} catch ( CarrierApiException $e ) {
    $this->logger->error( 'Carrier API failed', [ 'exception' => $e ] );
    return new WP_Error( 'carrier_api_error', $e->getMessage(), [], 502 );
}
```

## 7. Enum Usage (PHP 8.1+)

```php
enum ShipmentStatus: string {
    case Pending = 'pending';
    case Confirmed = 'confirmed';
    case InTransit = 'in_transit';
    case AtPort = 'at_port';
    case CustomsClearance = 'customs_clearance';
    case Delivered = 'delivered';
    case Cancelled = 'cancelled';
    
    public function label(): string {
        return match( $this ) {
            self::Pending           => __( 'Pending', 'eximera-core' ),
            self::Confirmed         => __( 'Confirmed', 'eximera-core' ),
            self::InTransit         => __( 'In Transit', 'eximera-core' ),
            self::AtPort            => __( 'At Port', 'eximera-core' ),
            self::CustomsClearance  => __( 'Customs Clearance', 'eximera-core' ),
            self::Delivered         => __( 'Delivered', 'eximera-core' ),
            self::Cancelled         => __( 'Cancelled', 'eximera-core' ),
        };
    }
}
```
