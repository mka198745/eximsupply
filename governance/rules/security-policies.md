# RL-003 — Security Policies

> **Level:** L1 — Security  
> **Enforcement:** Automated + Audit  
> **Version:** 1.0.0

---

## 1. Critical Security Rules

### 1.1 Secrets Management (ABSOLUTE)
> **Violation of this rule requires immediate incident response.**

- **NO secrets in code** — no API keys, passwords, tokens, salts in any repository
- All secrets via environment variables or vault (HashiCorp Vault / AWS Secrets Manager)
- `wp-config.php` reads from environment, never committed
- `.env` files in `.gitignore` — `.env.example` is the committed template
- Pre-commit hook runs secret detection (GitGuardian / detect-secrets)

### 1.2 Data Handling

| Data Classification | Encryption at Rest | Encryption in Transit | Access Control |
|--------------------|--------------------|-----------------------|----------------|
| Public content | No | TLS | None |
| Customer PII | Yes (AES-256) | TLS 1.3 | Role-based |
| Trade documents | Yes (AES-256) | TLS 1.3 + Signed URLs | Role-based |
| Passwords/Secrets | Hashed (bcrypt/Argon2) | N/A | System-only |
| Financial data | Yes (AES-256) | TLS 1.3 | Role-based + Audit |

### 1.3 Authentication & Authorization
- 2FA mandatory for all WordPress admin accounts
- Password policy: minimum 16 characters, mixed complexity
- Session timeout: 8 hours max, 30 min idle timeout
- Failed login lockout: 5 attempts → 15 min lockout
- Capability checks on every admin/sensitive operation
- `current_user_can()` with specific capability, never `administrator` role check

### 1.4 Input & Output
```php
// INPUT — Validate and sanitize
$shipment_id = isset( $_GET['shipment_id'] ) ? absint( $_GET['shipment_id'] ) : 0;
$tracking_number = isset( $_POST['tracking'] ) ? sanitize_text_field( wp_unslash( $_POST['tracking'] ) ) : '';

// OUTPUT — Escape for context
echo esc_html( $shipment->tracking_number );      // HTML context
echo esc_attr( $shipment->container_id );          // HTML attribute
echo esc_url( $shipment->tracking_url );           // URL context
echo wp_kses_post( $shipment->description );       // Rich content
```

### 1.5 SQL Injection Prevention
```php
// ✅ ALWAYS use prepare()
$results = $wpdb->get_results(
    $wpdb->prepare(
        "SELECT * FROM {$wpdb->prefix}eximera_shipments WHERE status = %s AND carrier_id = %d",
        $status,
        $carrier_id
    )
);

// ❌ NEVER concatenate user input
// $results = $wpdb->get_results( "SELECT * FROM ... WHERE status = '{$_GET['status']}'" ); // FATAL
```

### 1.6 XSS Prevention
- `esc_html()` for plain text output in HTML
- `esc_attr()` for attribute values
- `esc_url()` for URLs
- `wp_kses()` / `wp_kses_post()` for allowed HTML
- `wp_json_encode()` instead of `json_encode()` for JS context
- CSP headers to block inline scripts

### 1.7 CSRF Protection
- Nonce on every admin form: `wp_nonce_field()`
- Nonce on every AJAX action: check with `check_ajax_referer()`
- Nonce on REST API mutations: passed as `X-WP-Nonce` header

## 2. Dependency Security

- `composer audit` on every CI run
- Dependabot configured with auto-merge for patch updates
- Plugin vetting checklist before installation:
  - [ ] Active on >10,000 installs (or verified publisher)
  - [ ] Updated within last 3 months
  - [ ] No known vulnerabilities in WPScan DB
  - [ ] Follows WordPress Coding Standards
  - [ ] Compatible with PHP 8.1+

## 3. Incident Response Triggers

Any of these triggers immediate notification to Security Lead:
- Failed login spike (>50 in 5 minutes)
- File integrity monitoring alert
- WAF blocking rule trigger
- Unusual database query pattern
- New admin user creation
- Plugin/theme file modification detected

## 4. Compliance Checklist (Per Release)

- [ ] Dependency audit clean
- [ ] WPScan scan clean
- [ ] CSP headers present and correct
- [ ] HSTS header present (max-age ≥ 1 year)
- [ ] No secrets in repository
- [ ] All forms have nonce + capability checks
- [ ] File permissions verified
- [ ] 2FA enforced on all admin accounts
