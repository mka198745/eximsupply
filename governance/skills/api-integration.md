# SK-007 — API & Integration

> **Tier:** L2 — Senior  
> **Criticality:** Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

Design and implementation of REST APIs, GraphQL endpoints, third-party API integrations, and webhook systems that power the supply chain platform's connected ecosystem.

## 2. WordPress REST API

### 2.1 Custom Endpoints
- `register_rest_route()` with proper namespace: `eximera/v1`
- Authentication: cookie, application password, or JWT
- Permission callback: `permission_callback` on every endpoint
- Schema validation: `args` with `validate_callback` and `sanitize_callback`
- Pagination: `per_page`, `page`, `max_posts_per_page`
- Rate limiting per endpoint and user role

### 2.2 WPGraphQL (Phase 3+)
- Custom types, queries, and mutations
- Data loader pattern for N+1 prevention
- Authentication and authorization via JWT
- Query complexity analysis and depth limiting

## 3. Third-Party Integrations

| Integration | Purpose | Protocol |
|-------------|---------|----------|
| Shipping carriers (DHL, FedEx, Maersk, MSC) | Tracking, rates | REST/SOAP |
| Customs systems (ACE, ICS2) | Declaration filing | REST/SFTP |
| Insurance underwriters | Certificate generation | REST |
| Payment gateways (Stripe, Wise) | Invoicing | REST |
| ERP systems (SAP, Oracle, Microsoft Dynamics) | Data sync | REST/SFTP |
| WMS platforms | Inventory sync | REST |
| OCR/Document AI | Document digitization | REST |

## 4. Integration Patterns

### 4.1 Synchronous (Request-Response)
```php
// Always: timeout, retry, circuit breaker
$response = wp_remote_post($endpoint, [
    'timeout' => 15,
    'headers' => ['Authorization' => 'Bearer ' . $token],
    'body' => json_encode($payload),
]);
```

### 4.2 Asynchronous (Queue-Based)
- Action Scheduler for deferred processing
- Custom WP-Cron events for scheduled syncs
- Webhook receiver with signature verification

### 4.3 Circuit Breaker Pattern
- Track failure count per integration
- Open circuit after N consecutive failures
- Half-open after cooldown period
- Close on success

## 5. API Design Standards

- Resource-oriented URLs: `/eximera/v1/shipments/{id}/milestones`
- Consistent error format: `{ "code": "ERR_001", "message": "...", "data": {} }`
- Versioning via URL prefix: `/v1/`, `/v2/`
- Pagination headers: `X-WP-Total`, `X-WP-TotalPages`
- CORS headers for browser-based integrations
- Request IDs for tracing

## 6. Acceptance Criteria

- [ ] All custom endpoints have schema validation
- [ ] All integrations have retry and circuit breaker logic
- [ ] Webhook signatures verified on all incoming payloads
- [ ] API documentation auto-generated (OpenAPI spec)
- [ ] Rate limiting tested at 2x expected peak load
