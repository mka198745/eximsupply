# DEV-004 — Testing Standards

> **Version:** 1.0.0

---

## 1. Testing Pyramid

```
        ┌──────────┐
        │    E2E    │  ← Critical journeys (Playwright)
        │    10%    │
       ┌┴──────────┴┐
       │ Integration │  ← API + DB (wp-test-framework)
       │    20%      │
      ┌┴────────────┴┐
      │   Unit Tests  │  ← Business logic (PHPUnit + Jest)
      │      70%      │
     └──────────────┘
```

## 2. Testing Tools

| Layer | Tool | Language |
|-------|------|----------|
| PHP Unit | PHPUnit 10+ | PHP |
| PHP Integration | wp-test-framework | PHP |
| JS Unit | Vitest | TypeScript |
| React Component | Testing Library | TypeScript |
| E2E | Playwright | TypeScript |
| Visual Regression | Chromatic | — |
| Accessibility | axe-core + Pa11y | — |
| Performance | Lighthouse CI | — |
| API | REST Client (PHPUnit) | PHP |

## 3. PHP Unit Test Template

```php
<?php
declare(strict_types=1);

namespace Eximera\Logistics\Tests\Unit;

use Eximera\Logistics\Services\ShipmentTracker;
use Eximera\Logistics\Models\Shipment;
use PHPUnit\Framework\TestCase;
use PHPUnit\Framework\Attributes\CoversClass;
use PHPUnit\Framework\Attributes\Test;
use PHPUnit\Framework\Attributes\DataProvider;

#[CoversClass(ShipmentTracker::class)]
final class ShipmentTrackerTest extends TestCase {
    
    private ShipmentTracker $tracker;
    private CarrierAdapterInterface $carrierMock;
    
    protected function setUp(): void {
        parent::setUp();
        $this->carrierMock = $this->createMock(CarrierAdapterInterface::class);
        $this->tracker = new ShipmentTracker($this->carrierMock);
    }
    
    #[Test]
    public function should_return_tracking_data_for_valid_shipment(): void {
        // Arrange
        $shipmentId = 123;
        $trackingNumber = 'DHL123456';
        $expectedTracking = new ShipmentTracking(/*...*/);
        
        $this->carrierMock
            ->expects($this->once())
            ->method('fetch')
            ->with($trackingNumber)
            ->willReturn($expectedTracking);
        
        // Act
        $result = $this->tracker->getTracking($shipmentId, $trackingNumber);
        
        // Assert
        $this->assertNotNull($result);
        $this->assertSame($expectedTracking, $result);
    }
    
    #[Test]
    public function should_return_null_for_empty_tracking_number(): void {
        // Act
        $result = $this->tracker->getTracking(123, '');
        
        // Assert
        $this->assertNull($result);
    }
    
    #[Test]
    #[DataProvider('trackingNumberFormatProvider')]
    public function should_detect_carrier_from_tracking_format(
        string $trackingNumber,
        string $expectedCarrier
    ): void {
        $carrier = $this->tracker->detectCarrier($trackingNumber);
        $this->assertSame($expectedCarrier, $carrier);
    }
    
    public static function trackingNumberFormatProvider(): array {
        return [
            'DHL format' => ['DHL123456789', 'dhl'],
            'UPS format' => ['1Z999AA10123456784', 'ups'],
            'FedEx format' => ['7489999999999999', 'fedex'],
            'unknown format' => ['XXXXXXXXX', 'unknown'],
        ];
    }
}
```

## 4. WordPress Integration Test

```php
<?php
declare(strict_types=1);

namespace Eximera\Core\Tests\Integration;

use WP_UnitTestCase;

final class ShipmentPostTypeTest extends WP_UnitTestCase {
    
    private int $shipmentId;
    
    protected function setUp(): void {
        parent::setUp();
        
        // Create test shipment
        $this->shipmentId = wp_insert_post([
            'post_type'   => 'eximera_shipment',
            'post_title'  => 'Test Shipment',
            'post_status' => 'publish',
            'meta_input'  => [
                '_eximera_tracking_number' => 'DHL123456',
                '_eximera_origin'          => 'Shanghai',
                '_eximera_destination'     => 'Rotterdam',
            ],
        ]);
    }
    
    public function test_shipment_post_type_registered(): void {
        $this->assertTrue(post_type_exists('eximera_shipment'));
    }
    
    public function test_tracking_number_meta_saved(): void {
        $tracking = get_post_meta($this->shipmentId, '_eximera_tracking_number', true);
        $this->assertSame('DHL123456', $tracking);
    }
    
    public function test_shipment_rest_api_accessible(): void {
        $request = new \WP_REST_Request('GET', "/wp/v2/eximera_shipment/{$this->shipmentId}");
        $response = rest_do_request($request);
        
        $this->assertSame(200, $response->get_status());
    }
}
```

## 5. TypeScript / React Test

```typescript
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, it, expect, vi } from 'vitest';
import { ShipmentTracker } from './ShipmentTracker';

describe('ShipmentTracker', () => {
  it('should show loading state initially', () => {
    render(<ShipmentTracker shipmentId={123} />);
    
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText(/loading/i)).toBeInTheDocument();
  });
  
  it('should display tracking data when loaded', async () => {
    // Mock fetch
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({
        id: 123,
        trackingNumber: 'DHL123456',
        status: 'in_transit',
      }),
    } as Response);
    
    render(<ShipmentTracker shipmentId={123} />);
    
    await waitFor(() => {
      expect(screen.getByText('DHL123456')).toBeInTheDocument();
    });
    
    expect(screen.getByText(/in transit/i)).toBeInTheDocument();
  });
  
  it('should show error state on API failure', async () => {
    vi.spyOn(global, 'fetch').mockRejectedValueOnce(new Error('Network error'));
    
    render(<ShipmentTracker shipmentId={123} />);
    
    await waitFor(() => {
      expect(screen.getByText(/failed/i)).toBeInTheDocument();
    });
  });
  
  it('should call onStatusChange when tracking loads', async () => {
    const onStatusChange = vi.fn();
    
    vi.spyOn(global, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: () => Promise.resolve({ id: 123, status: 'delivered' }),
    } as Response);
    
    render(
      <ShipmentTracker
        shipmentId={123}
        onStatusChange={onStatusChange}
      />
    );
    
    await waitFor(() => {
      expect(onStatusChange).toHaveBeenCalledWith('delivered');
    });
  });
});
```

## 6. Coverage Requirements

| Metric | Minimum | Target |
|--------|---------|--------|
| Line coverage | 80% | 90% |
| Branch coverage | 75% | 85% |
| Function coverage | 80% | 90% |
| Uncovered lines | 0 critical paths | All paths tested |

### Coverage Exclusions
```xml
<!-- phpunit.xml -->
<source>
  <include>
    <directory>src/</directory>
  </include>
  <exclude>
    <directory>src/Exceptions/</directory>    <!-- Boilerplate -->
    <directory>src/DTOs/</directory>          <!-- Data containers -->
    <file>plugin.php</file>                   <!-- Bootstrap -->
  </exclude>
</source>
```

## 7. CI Test Gate

```yaml
test:
  runs-on: ubuntu-latest
  steps:
    - run: composer test:unit
    - run: composer test:integration
    - run: npx vitest --coverage
    - name: Check coverage
      run: |
        # Fail if coverage below threshold
        php vendor/bin/coverage-check coverage.xml 80
        npx vitest --coverage --coverage.thresholds.lines=80
```
