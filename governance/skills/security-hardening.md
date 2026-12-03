# SK-006 — Security Hardening

> **Tier:** L3 — Lead Architect  
> **Criticality:** Mission-Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

Enterprise WordPress security: hardening, monitoring, incident response, and compliance. Protects customer PII, trade secrets, and financial data across the supply chain platform.

## 2. WordPress-Specific Hardening

### 2.1 File System
- `wp-config.php` above web root (Bedrock pattern)
- Disable file editing in admin: `DISALLOW_FILE_EDIT` = true
- Disable plugin/theme install in admin: `DISALLOW_FILE_MODS` = true (production)
- Directory permissions: 755 for dirs, 644 for files
- `wp-content/uploads` — no PHP execution
- `.htaccess` / nginx rules to block sensitive files

### 2.2 Authentication
- Two-Factor Authentication (2FA) mandatory for all admin users
- Password policy: 16+ characters, complexity enforced
- Brute force protection: rate limiting, IP blacklisting
- XML-RPC disabled unless explicitly needed
- Application passwords for REST API with scope limits
- JWT-based auth for headless (with refresh token rotation)

### 2.3 Data Protection
- Database prefix NOT `wp_`
- Salts & keys rotated every 90 days
- PII encrypted at rest (application-level encryption)
- SSL/TLS everywhere (HSTS preload)
- `referrer-policy`, `permissions-policy` headers
- CSP (Content Security Policy) with reporting

### 2.4 Dependency Security
- Composer audit on every CI run
- Dependabot/Renovate for automated updates
- Plugin vetting: update frequency, active installs, vulnerability history
- No nulled/premium plugins without license and audit

## 3. Supply Chain Specific Security

| Concern | Mitigation |
|---------|------------|
| Trade secret exposure | Field-level encryption, audit logging |
| Supplier PII | Encrypted storage, access control lists |
| Financial transaction data | PCI-DSS aligned (if applicable) |
| Shipping documents | Signed URLs with expiry for downloads |
| API keys for logistics partners | Vault-based secrets, rotation policy |

## 4. Incident Response

1. **Detect** — WAF alerts, file integrity monitoring, anomaly detection
2. **Contain** — Isolate affected systems, revoke compromised keys
3. **Eradicate** — Remove malware, patch vulnerability, reset credentials
4. **Recover** — Restore from clean backup, verify data integrity
5. **Post-Mortem** — Document timeline, root cause, preventive measures

## 5. Compliance

| Framework | Applicability |
|-----------|--------------|
| GDPR | EU customer/supplier data |
| CCPA | California residents |
| ISO 27001 | Information security management |
| SOC 2 | Service organization controls |

## 6. Acceptance Criteria

- [ ] Security hardening checklist fully implemented
- [ ] WAF configured and tested
- [ ] Penetration test passed (by external firm)
- [ ] Incident response plan documented and drilled
- [ ] All secrets managed outside codebase
- [ ] CSP deployed without `unsafe-inline` or `unsafe-eval`
