# AR-006 — Integration Patterns

> **Version:** 1.0.0  
> **Scope:** Third-Party Integration Architecture

---

## 1. Integration Catalog

| # | Integration | Phase | Protocol | Direction | Criticality |
|---|------------|-------|----------|-----------|-------------|
| 1 | CRM (HubSpot/Salesforce) | Phase 1 | REST | Bidirectional | High |
| 2 | Email (SendGrid/Mailgun) | Phase 1 | SMTP/REST | Outbound | High |
| 3 | Analytics (GA4/Matomo) | Phase 1 | JS Tag | Outbound | Medium |
| 4 | Payment (Stripe/Wise) | Phase 2 | REST | Bidirectional | Critical |
| 5 | Shipping Carriers | Phase 2 | REST/SOAP | Bidirectional | Critical |
| 6 | Customs Systems | Phase 2 | REST/SFTP | Bidirectional | Critical |
| 7 | Insurance Underwriters | Phase 2 | REST | Bidirectional | High |
| 8 | ERP (SAP/Oracle) | Phase 3 | REST/SFTP | Bidirectional | High |
| 9 | WMS Platforms | Phase 3 | REST | Bidirectional | High |
| 10 | OCR/Document AI | Phase 4 | REST | Bidirectional | Medium |
| 11 | ML Prediction Engine | Phase 4 | REST/gRPC | Bidirectional | Medium |

## 2. Integration Adapter Pattern

Every integration follows a unified adapter pattern:

```php
namespace Eximera\Integrations\Carriers;

interface CarrierAdapterInterface {
    public function get_rates( ShipmentRequest $request ): array;
    public function create_shipment( ShipmentRequest $request ): ShipmentResponse;
    public function get_tracking( string $tracking_number ): TrackingResponse;
    public function cancel_shipment( string $carrier_shipment_id ): bool;
    public function is_healthy(): bool;
}
```

### 2.1 Adapter Implementation
```php
class DhlAdapter extends AbstractCarrierAdapter implements CarrierAdapterInterface {
    
    private string $api_key;
    private string $base_url;
    private HttpClient $http;
    private LoggerInterface $logger;
    
    public function get_rates( ShipmentRequest $request ): array {
        $cache_key = 'dhl_rates_' . md5( serialize( $request ) );
        
        // Cache check
        $cached = get_transient( $cache_key );
        if ( false !== $cached ) {
            return $cached;
        }
        
        try {
            $response = $this->http->post(
                "{$this->base_url}/rates",
                $this->build_rate_request( $request ),
                [ 'timeout' => 15, 'headers' => $this->auth_header() ]
            );
            
            $rates = $this->parse_rate_response( $response );
            
            // Cache for 1 hour
            set_transient( $cache_key, $rates, HOUR_IN_SECONDS );
            
            return $rates;
            
        } catch ( ApiException $e ) {
            $this->logger->error( 'DHL rate request failed', [
                'error' => $e->getMessage(),
                'request' => $request->to_array(),
            ] );
            
            // Circuit breaker check
            $this->circuit_breaker->record_failure();
            
            throw $e;
        }
    }
}
```

## 3. Circuit Breaker Implementation

```php
class CircuitBreaker {
    private int $failure_threshold = 5;
    private int $cooldown_seconds = 300; // 5 minutes
    private string $service_name;
    
    public function is_open(): bool {
        $failures = get_transient( "cb_{$this->service_name}_failures" ) ?: 0;
        $last_failure = get_transient( "cb_{$this->service_name}_last_failure" );
        
        if ( $failures >= $this->failure_threshold ) {
            if ( $last_failure && ( time() - $last_failure ) < $this->cooldown_seconds ) {
                return true; // Circuit OPEN
            }
            // Cooldown expired → Half-Open
            delete_transient( "cb_{$this->service_name}_failures" );
        }
        
        return false; // Circuit CLOSED
    }
    
    public function record_success(): void {
        delete_transient( "cb_{$this->service_name}_failures" );
    }
    
    public function record_failure(): void {
        $failures = get_transient( "cb_{$this->service_name}_failures" ) ?: 0;
        set_transient( "cb_{$this->service_name}_failures", $failures + 1, 3600 );
        set_transient( "cb_{$this->service_name}_last_failure", time(), 3600 );
    }
}
```

## 4. Webhook Receiver Pattern

```php
// Register webhook endpoint
add_action( 'rest_api_init', function() {
    register_rest_route( 'eximera/v1', '/webhooks/(?P<provider>[a-z-]+)', [
        'methods'  => 'POST',
        'callback' => 'eximera_handle_webhook',
        'permission_callback' => 'eximera_verify_webhook_signature',
    ] );
} );

function eximera_verify_webhook_signature( \WP_REST_Request $request ): bool {
    $provider = $request->get_param( 'provider' );
    $signature = $request->get_header( 'X-Webhook-Signature' );
    $payload = $request->get_body();
    
    // Retrieve provider-specific secret
    $secret = eximera_get_webhook_secret( $provider );
    
    if ( ! $secret ) {
        return false;
    }
    
    $expected = hash_hmac( 'sha256', $payload, $secret );
    
    return hash_equals( $expected, $signature );
}
```

## 5. Scheduled Sync Pattern

```php
// Register cron schedule
add_filter( 'cron_schedules', function( array $schedules ): array {
    $schedules['every_15_minutes'] = [
        'interval' => 15 * MINUTE_IN_SECONDS,
        'display'  => 'Every 15 Minutes',
    ];
    return $schedules;
} );

// Schedule sync on plugin activation
function eximera_schedule_carrier_sync(): void {
    if ( ! wp_next_scheduled( 'eximera_carrier_sync' ) ) {
        wp_schedule_event( time(), 'every_15_minutes', 'eximera_carrier_sync' );
    }
}

// Sync handler
add_action( 'eximera_carrier_sync', function() {
    $carriers = [ 'dhl', 'fedex', 'msc' ];
    
    foreach ( $carriers as $carrier ) {
        try {
            $adapter = CarrierFactory::create( $carrier );
            $adapter->sync_tracking_updates();
        } catch ( \Exception $e ) {
            error_log( "Carrier sync failed for {$carrier}: " . $e->getMessage() );
            // Continue with next carrier — don't let one failure block all
        }
    }
} );
```

## 6. Integration Monitoring

All integrations report to a centralized health dashboard:

```php
function eximera_get_integration_health(): array {
    $integrations = IntegrationRegistry::get_all();
    $health = [];
    
    foreach ( $integrations as $name => $adapter ) {
        $health[ $name ] = [
            'status' => $adapter->get_status(),    // 'healthy', 'degraded', 'down'
            'last_success' => $adapter->get_last_success_time(),
            'last_failure' => $adapter->get_last_failure_time(),
            'failure_count_24h' => $adapter->get_failure_count( 24 * HOUR_IN_SECONDS ),
            'avg_response_time' => $adapter->get_avg_response_time(),
            'circuit_breaker' => $adapter->get_circuit_state(),
        ];
    }
    
    return $health;
}

// REST endpoint
// GET /wp-json/eximera/v1/system/integrations-health
```
