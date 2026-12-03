# WF-003 — Testing Workflow

> **Audience:** QA + Engineers  
> **Cadence:** Per Feature  
> **Version:** 1.0.0

---

## 1. Testing Pyramid

```
        ┌──────┐
        │ E2E  │  ← Critical user journeys (Playwright)
        │ 5%   │
       ┌┴──────┴┐
       │Integration│ ← API + Database (wp-test-framework)
       │   15%     │
      ┌┴──────────┴┐
      │  Unit Tests  │ ← Business logic (PHPUnit + Jest)
      │     80%      │
     └──────────────┘
```

## 2. Test Types & Tools

| Type | Tool | Scope | Target Coverage |
|------|------|-------|----------------|
| PHP Unit | PHPUnit | Classes, functions, services | >80% |
| JS Unit | Jest / Vitest | React components, utilities | >80% |
| PHP Integration | wp-test-framework | DB queries, hooks, REST API | All endpoints |
| E2E | Playwright | Critical user journeys | All critical paths |
| Visual Regression | Percy / Chromatic | UI components | All components |
| Accessibility | axe-core + Pa11y | All templates | WCAG 2.1 AA |
| Performance | Lighthouse CI | Key pages | Budget enforced |

## 3. Test Writing Standards

### 3.1 Unit Test Structure
```php
/**
 * @covers Eximera\Logistics\ShipmentService::calculate_eta
 */
class ShipmentServiceTest extends WP_UnitTestCase {
    
    public function test_calculate_eta_returns_correct_date_for_sea_freight(): void {
        // Arrange
        $service = new ShipmentService();
        $origin = 'Shanghai';
        $destination = 'Rotterdam';
        
        // Act
        $eta = $service->calculate_eta( $origin, $destination, 'sea' );
        
        // Assert
        $this->assertInstanceOf( DateTime::class, $eta );
        $this->assertGreaterThan( new DateTime('+25 days'), $eta );
    }
    
    public function test_calculate_eta_throws_for_invalid_mode(): void {
        $this->expectException( InvalidArgumentException::class );
        (new ShipmentService())->calculate_eta( 'A', 'B', 'rocket' );
    }
}
```

### 3.2 Test Naming Convention
```
test_{method_name}_{scenario}_{expected_outcome}

test_calculate_eta_with_sea_freight_returns_valid_date
test_calculate_eta_with_invalid_mode_throws_exception
test_get_shipment_with_cached_result_does_not_query_database
```

## 4. QA Workflow

### 4.1 Feature Testing
```
Feature Branch → Dev Deploy → Automated Tests →
QA Exploratory Testing → Bug Reports → Fixes →
Re-test → QA Sign-off → Merge to Release
```

### 4.2 Regression Testing (Per Release)
- Smoke test: 15 critical paths
- Full regression suite: all features
- Cross-browser matrix
- Mobile device testing
- Accessibility audit

### 4.3 Bug Severity Classification

| Severity | Definition | Fix Timeline |
|----------|-----------|-------------|
| **P0 — Critical** | Site down, data loss, security breach | Immediate |
| **P1 — High** | Core functionality broken, no workaround | 24 hours |
| **P2 — Medium** | Feature partially broken, workaround exists | Next sprint |
| **P3 — Low** | Cosmetic, minor UX issue | Backlog |

## 5. Test Environments

| Environment | Data | Use |
|-------------|------|-----|
| Dev | Synthetic | Dev testing |
| Staging | Sanitized prod copy | QA + UAT |
| Production | Live | Smoke tests only |

## 6. CI Test Pipeline

```yaml
# Per commit
test-php:
  - composer install
  - vendor/bin/phpunit --coverage-clover=coverage.xml
  - vendor/bin/phpstan analyse --level=6

test-js:
  - npm ci
  - npm run test -- --coverage
  - npm run lint

test-e2e:
  - npm run build
  - npx playwright test --project=chromium

coverage-check:
  - coverage must be >80% (unit)
  - coverage must not decrease from baseline
```
