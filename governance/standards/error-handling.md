# DEV-008 — Error Handling Standards

> **Version:** 1.0.0

---

## 1. Exception Hierarchy

```
\Exception
├── Eximera\Core\Exceptions\EximeraException          # Base exception
│   ├── Eximera\Core\Exceptions\ValidationException    # Invalid input
│   ├── Eximera\Core\Exceptions\NotFoundException      # Resource not found
│   ├── Eximera\Core\Exceptions\AuthorizationException # Permission denied
│   ├── Eximera\Core\Exceptions\ConflictException      # Duplicate/conflict
│   ├── Eximera\Core\Exceptions\RateLimitException     # Too many requests
│   └── Eximera\Core\Exceptions\IntegrationException   # External API failure
│       ├── CarrierApiException
│       ├── PaymentGatewayException
│       └── CustomsSystemException
```

## 2. Base Exception Class

```php
namespace Eximera\Core\Exceptions;

abstract class EximeraException extends \Exception {
    
    protected string $errorCode;
    protected array $context;
    protected int $httpStatusCode;
    
    public function __construct(
        string $message = '',
        string $errorCode = 'EXIMERA_ERR_UNKNOWN',
        array $context = [],
        int $httpStatusCode = 500,
        ?\Throwable $previous = null,
    ) {
        parent::__construct( $message, 0, $previous );
        $this->errorCode      = $errorCode;
        $this->context        = $context;
        $this->httpStatusCode = $httpStatusCode;
    }
    
    public function getErrorCode(): string {
        return $this->errorCode;
    }
    
    public function getContext(): array {
        return $this->context;
    }
    
    public function getHttpStatusCode(): int {
        return $this->httpStatusCode;
    }
    
    public function toArray(): array {
        return [
            'code'    => $this->errorCode,
            'message' => $this->getMessage(),
            'data'    => $this->context,
        ];
    }
}
```

## 3. Specific Exceptions

```php
// Not Found
class NotFoundException extends EximeraException {
    public function __construct( string $resource, int|string $id ) {
        parent::__construct(
            message: sprintf( '%s #%s not found.', $resource, $id ),
            errorCode: 'EXIMERA_ERR_NOT_FOUND',
            context: [ 'resource' => $resource, 'id' => $id ],
            httpStatusCode: 404,
        );
    }
}

// Validation
class ValidationException extends EximeraException {
    public function __construct( array $errors ) {
        parent::__construct(
            message: 'Validation failed.',
            errorCode: 'EXIMERA_ERR_VALIDATION',
            context: [ 'errors' => $errors ],
            httpStatusCode: 422,
        );
    }
}

// Authorization — user logged in but lacks permission
class AuthorizationException extends EximeraException {
    public function __construct( string $action = '', string $resource = '' ) {
        parent::__construct(
            message: 'You do not have permission to perform this action.',
            errorCode: 'EXIMERA_ERR_FORBIDDEN',
            context: [ 'action' => $action, 'resource' => $resource ],
            httpStatusCode: 403,
        );
    }
}

// Integration — external API failure
class IntegrationException extends EximeraException {
    public function __construct( string $service, string $details = '' ) {
        parent::__construct(
            message: sprintf( 'External service error: %s', $service ),
            errorCode: 'EXIMERA_ERR_INTEGRATION',
            context: [ 'service' => $service, 'details' => $details ],
            httpStatusCode: 502,
        );
    }
}
```

## 4. Error Handling Pattern

### API Controller
```php
public function get_shipment( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
    try {
        $shipment_id = (int) $request->get_param( 'id' );
        $shipment = $this->service->get_by_id( $shipment_id );
        
        return new \WP_REST_Response( $shipment->to_array(), 200 );
        
    } catch ( NotFoundException $e ) {
        return new \WP_Error(
            $e->getErrorCode(),
            $e->getMessage(),
            [ 'status' => $e->getHttpStatusCode() ]
        );
        
    } catch ( AuthorizationException $e ) {
        return new \WP_Error(
            $e->getErrorCode(),
            $e->getMessage(),
            [ 'status' => $e->getHttpStatusCode() ]
        );
        
    } catch ( EximeraException $e ) {
        $this->logger->error( $e->getMessage(), $e->getContext() );
        
        return new \WP_Error(
            $e->getErrorCode(),
            // Don't expose internal error details in production
            WP_DEBUG ? $e->getMessage() : 'An internal error occurred.',
            [ 'status' => $e->getHttpStatusCode() ]
        );
    }
}
```

## 5. WordPress Error Handling

### WP_Error Usage
```php
// For WordPress APIs (REST, AJAX, admin)
return new WP_Error(
    'shipment_not_found',                          // Code
    __( 'Shipment not found.', 'eximera-core' ),  // User message
    [ 'shipment_id' => $shipment_id ]              // Debug data
);

// Checking WP_Error
$result = $service->do_something();
if ( is_wp_error( $result ) ) {
    $code = $result->get_error_code();
    $message = $result->get_error_message();
}
```

## 6. Logging Standards

```php
use Eximera\Core\Services\LoggerService;

class ShipmentService {
    
    public function __construct(
        private readonly LoggerService $logger,
    ) {}
    
    public function update_status( int $id, string $new_status ): void {
        try {
            // ... update logic
            $this->logger->info( 'Shipment status updated', [
                'shipment_id' => $id,
                'old_status'  => $old_status,
                'new_status'  => $new_status,
            ] );
            
        } catch ( \Exception $e ) {
            $this->logger->error( 'Failed to update shipment status', [
                'shipment_id' => $id,
                'exception'   => $e,
            ] );
            throw $e;
        }
    }
}
```

### Log Levels
| Level | Usage |
|-------|-------|
| `emergency` | System unusable |
| `alert` | Immediate action required |
| `critical` | Critical conditions |
| `error` | Runtime errors (caught exceptions) |
| `warning` | Exceptional but not errors |
| `notice` | Normal but significant events |
| `info` | Interesting events (e.g., status changes) |
| `debug` | Detailed debugging (dev/staging only) |

## 7. User-Facing Error Messages

### Principles
- Never expose internal details (file paths, SQL, stack traces)
- Always suggest next action
- Always be empathetic (not blameful)
- Always translated

```php
// ✅ Good user-facing error
__( 'We could not find that shipment. Please check your tracking number and try again.', 'eximera-core' );

__( 'Something went wrong on our end. Please try again in a moment, or contact support if the issue persists.', 'eximera-core' );

// ❌ Bad user-facing error
__( 'Error: PDOException in ShipmentService.php line 142.', 'eximera-core' );
__( 'Invalid input.', 'eximera-core' );  // Too vague — which input?
```

## 8. Debug Mode

```php
// Development — show details
if ( defined( 'WP_DEBUG' ) && WP_DEBUG ) {
    $message = $e->getMessage();
    $data = [
        'file'  => $e->getFile(),
        'line'  => $e->getLine(),
        'trace' => $e->getTraceAsString(),
    ];
}

// Production — hide details
else {
    $message = __( 'An unexpected error occurred.', 'eximera-core' );
    $data = [ 'error_id' => wp_generate_uuid4() ]; // For support reference
}
```
