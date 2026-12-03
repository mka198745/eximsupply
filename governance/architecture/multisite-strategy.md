# AR-007 — Multisite Strategy

> **Version:** 1.0.0  
> **Scope:** Multi-Site Topology for Phase 2+

---

## 1. Multisite Decision

| Phase | Multisite | Rationale |
|-------|-----------|-----------|
| Phase 1 | **No** | Single corporate website. Multisite adds complexity without benefit. |
| Phase 2 | **Optional** | Customer portal could use sub-sites per large enterprise client. |
| Phase 3 | **Yes** | Supplier portal benefits from isolated sub-sites per supplier. |
| Phase 4 | **Yes (expanded)** | Full multi-tenant with shared AI services. |

## 2. Multisite Topology (Phase 3+)

```
Network (eximeratrade.com)
├── Main Site (eximeratrade.com)
│   └── Corporate Website (Phase 1 content)
│
├── Customer Portal (portal.eximeratrade.com)
│   ├── Default customer experience
│   └── Enterprise sub-sites (optional):
│       └── acme.portal.eximeratrade.com
│
├── Supplier Portal (supplier.eximeratrade.com)
│   ├── Default supplier experience
│   └── Per-supplier sub-sites:
│       ├── supplier-a.eximeratrade.com
│       ├── supplier-b.eximeratrade.com
│       └── ...
│
└── Regional Sites (Phase 4)
    ├── eximeratrade.cn (China)
    ├── eximeratrade.com.tr (Turkey)
    └── eximeratrade.ae (UAE)
```

## 3. Multisite Configuration

```php
// wp-config.php — Multisite enable
define( 'WP_ALLOW_MULTISITE', true );
define( 'MULTISITE', true );
define( 'SUBDOMAIN_INSTALL', true );
define( 'DOMAIN_CURRENT_SITE', 'eximeratrade.com' );
define( 'PATH_CURRENT_SITE', '/' );
define( 'SITE_ID_CURRENT_SITE', 1 );
define( 'BLOG_ID_CURRENT_SITE', 1 );

// EXIMERA custom
define( 'EXIMERA_MULTISITE_MODE', 'subdomain' ); // subdomain | subdirectory | domain
define( 'EXIMERA_SHARED_PLUGINS', serialize([
    'eximera-core',
    'eximera-seo',
    'eximera-multilingual',
]) );
define( 'EXIMERA_PER_SITE_PLUGINS', serialize([
    'eximera-supplier',
    'eximera-customs',
]) );
```

## 4. Data Sharing Strategy

### 4.1 Global Tables (Shared Across Network)
```
wp_users            — Shared user base
wp_usermeta         — Shared user metadata
eximera_shipments   — Global shipment registry
eximera_carriers    — Global carrier catalog
```

### 4.2 Per-Site Tables
```
wp_{blog_id}_posts  — Site-specific content
wp_{blog_id}_options— Site-specific settings
eximera_supplier_{id}_* — Supplier-specific data
```

### 4.3 Cross-Site Data Access
```php
// Access another site's data
switch_to_blog( $supplier_blog_id );
$orders = get_posts( [ 'post_type' => 'eximera_order' ] );
restore_current_blog();

// OR use REST API (preferred for Phase 3+)
$response = wp_remote_get( "https://supplier-a.eximeratrade.com/wp-json/eximera/v1/orders" );
```

## 5. Network Admin Architecture

```
Super Admin
├── Manage Network Settings
├── Create/Delete Sites
├── Network Plugin Management
├── Network User Management
└── Network-wide Settings

Site Admin (per supplier/customer site)
├── Site-specific content
├── Site-specific users
├── Site-specific settings
└── Assigned plugins only
```

## 6. Multisite Considerations

| Concern | Strategy |
|---------|----------|
| Performance | Redis per-site prefix. CDN at network level. |
| Security | Site isolation via WordPress roles. No cross-site capability leakage. |
| Backups | Per-site + network-level backups. |
| Migrations | Network-aware migrations. Schema changes applied once, data per site. |
| Staging | Clone single site or whole network. |
| SEO | Hreflang between regional sites. Canonical URLs. |
| Plugin Conflicts | Shared plugins: network activated. Per-site plugins: site activated. |
