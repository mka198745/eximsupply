# SK-003 — Plugin Development

> **Tier:** L2 — Senior  
> **Criticality:** Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

Enterprise-grade WordPress plugin development: modular, testable, secure, with proper activation/deactivation/uninstall lifecycle, dependency management, and integration patterns.

## 2. Core Competencies

### 2.1 Plugin Architecture Patterns
- MVC/MVP separation within plugin namespace
- Service container / dependency injection
- Autoloading via Composer (PSR-4)
- Feature flags for phased rollouts
- Plugin dependency declaration (Requires Plugins header)

### 2.2 Lifecycle Management
- Activation: capability seeding, custom table creation, option defaults
- Deactivation: cron unscheduling, temporary cleanup
- Uninstall: complete data removal via `uninstall.php`
- Upgrade routines: version-aware migration scripts

### 2.3 Custom Post Types & Taxonomies
- CPT registration with correct `capability_type`, `rewrite`, `supports`
- Taxonomy with meta support (Term Meta API)
- Custom admin columns, filters, sortable columns
- ACF/Pods/CMB2 decision matrix for meta fields

### 2.4 WordPress APIs
- Settings API for options pages
- Transients API for temporary caching
- HTTP API for external requests
- File System API for file operations
- Database API: `$wpdb` best practices with prepared statements

### 2.5 Security
- Nonce verification on every admin/sensitive request
- Capability checks (`current_user_can`) before privileged operations
- Data validation (input) and sanitization (output)
- Escaping: `esc_html`, `esc_attr`, `esc_url`, `wp_kses`
- SQL injection prevention: always use `$wpdb->prepare()`

## 3. Custom Plugin Inventory (EXIMERA)

| Plugin | Purpose | Phase |
|--------|---------|-------|
| `eximera-core` | Core business logic, CPTs, taxonomies | Phase 1 |
| `eximera-procurement` | Procurement workflows | Phase 2 |
| `eximera-supplier` | Supplier portal functionality | Phase 3 |
| `eximera-inspection` | Quality inspection management | Phase 2 |
| `eximera-logistics` | Shipment tracking & logistics | Phase 2 |
| `eximera-customs` | Customs documentation | Phase 2 |
| `eximera-warehouse` | Warehouse/inventory management | Phase 3 |
| `eximera-insurance` | Cargo insurance workflows | Phase 2 |
| `eximera-ai` | AI-powered analytics & prediction | Phase 4 |

## 4. Code Quality Gates

| Gate | Tool | Threshold |
|------|------|-----------|
| PHPCS | WordPress-Extra | 0 errors |
| PHPStan | Level 6 | 0 errors |
| Unit Tests | PHPUnit | >80% coverage |
| Integration Tests | wp-test-framework | All passing |
| E2E Tests | Playwright | All passing |

## 5. Acceptance Criteria

- [ ] Can scaffold a plugin with proper PSR-4 autoloading
- [ ] Plugin passes PHPCS with WordPress-Extra standard
- [ ] All database queries use `$wpdb->prepare()`
- [ ] All admin forms include nonce + capability check
- [ ] Upgrade routine handles v1→v2 data migration
