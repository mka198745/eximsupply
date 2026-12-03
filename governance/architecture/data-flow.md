# AR-005 — Data Flow Architecture

> **Version:** 1.0.0  
> **Scope:** How Data Moves Through the System

---

## 1. Data Flow Diagram

```
┌────────────────────────────────────────────────────────────────┐
│                        DATA SOURCES                             │
│  Content Editors │ Users │ API Clients │ Integrations │ AI/ML   │
└──────┬───────────┬───────┬────────────┬──────────────┬─────────┘
       │           │       │            │              │
       ▼           ▼       ▼            ▼              ▼
┌────────────────────────────────────────────────────────────────┐
│                    INPUT LAYER                                   │
│  ┌──────────┐ ┌──────────┐ ┌──────────┐ ┌──────────────────┐   │
│  │ REST API │ │ GraphQL  │ │ Webhooks │ │ WP Admin / Block │   │
│  │          │ │          │ │          │ │ Editor           │   │
│  └────┬─────┘ └────┬─────┘ └────┬─────┘ └────────┬─────────┘   │
└───────┼────────────┼────────────┼────────────────┼─────────────┘
        │            │            │                │
        ▼            ▼            ▼                ▼
┌────────────────────────────────────────────────────────────────┐
│                   VALIDATION LAYER                               │
│  Nonce Check │ Capability Check │ Schema Validation │ Rate Limit │
└──────────────────────────────┬─────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────┐
│                   BUSINESS LOGIC LAYER                           │
│  Service Classes │ Workflow Engines │ Event Dispatcher          │
└──────────────────────────────┬─────────────────────────────────┘
                               │
                               ▼
┌────────────────────────────────────────────────────────────────┐
│                      DATA LAYER                                  │
│  ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌────────────┐  │
│  │ WordPress │   │ Custom   │   │ Redis    │   │ Elastic-   │  │
│  │ DB (wp_*) │   │ Tables   │   │ Cache    │   │ search     │  │
│  └──────────┘   └──────────┘   └──────────┘   └────────────┘  │
└────────────────────────────────────────────────────────────────┘
```

## 2. Data Domains & Storage

| Data Domain | Storage | Rationale |
|-------------|---------|-----------|
| Pages, Posts (Content) | `wp_posts` + `wp_postmeta` | WordPress-native content management |
| Media | `wp_posts` (attachment) + S3 | WP manages metadata, S3 stores files |
| Users | `wp_users` + `wp_usermeta` | WordPress auth system |
| Site Settings | `wp_options` | WordPress options API |
| Shipments | `eximera_shipments` (custom) | Relational integrity, high volume |
| Inspections | `eximera_inspections` (custom) | Complex nested data |
| Suppliers | `wp_users` + `eximera_suppliers` | Hybrid: auth in WP, profile in custom |
| Analytics | External data warehouse (Phase 4) | OLAP workloads |

## 3. Cache-Aside Pattern (Primary Data Access)

```php
function get_shipment( int $id ): ?Shipment {
    // 1. Try cache
    $cache_key = "shipment:{$id}";
    $data = wp_cache_get( $cache_key, 'eximera' );
    
    if ( false !== $data ) {
        return Shipment::from_array( $data );
    }
    
    // 2. Query database
    $row = $wpdb->get_row(
        $wpdb->prepare(
            "SELECT * FROM {$wpdb->prefix}eximera_shipments WHERE id = %d",
            $id
        )
    );
    
    if ( ! $row ) {
        // 3a. Cache miss — store null to prevent cache penetration
        wp_cache_add( $cache_key, null, 'eximera', 60 );
        return null;
    }
    
    // 3b. Populate cache
    wp_cache_set( $cache_key, (array) $row, 'eximera', 300 );
    
    return Shipment::from_row( $row );
}
```

## 4. Event-Driven Updates

### 4.1 WordPress Hook-Based Events
```php
// When shipment status changes
do_action( 'eximera/shipment/status_updated', $shipment_id, $old_status, $new_status );

// Listeners
add_action( 'eximera/shipment/status_updated', 'eximera_invalidate_shipment_cache', 10, 3 );
add_action( 'eximera/shipment/status_updated', 'eximera_notify_customer', 20, 3 );
add_action( 'eximera/shipment/status_updated', 'eximera_log_audit_trail', 30, 3 );
```

### 4.2 Async Processing (Action Scheduler — Phase 2+)
```php
// Schedule async task
as_enqueue_async_action( 'eximera_generate_inspection_report', [ $inspection_id ] );

// Async handler
add_action( 'eximera_generate_inspection_report', function( int $inspection_id ) {
    $report = new InspectionReport( $inspection_id );
    $report->generate_pdf();
    $report->email_to_stakeholders();
} );
```

## 5. Search Data Flow

```
┌──────────┐     ┌──────────┐     ┌──────────────┐
│  Content  │────▶│  Index   │────▶│ Elasticsearch │
│  Create/  │     │  Hook    │     │  Index        │
│  Update   │     └──────────┘     └──────┬───────┘
└──────────┘                              │
                                          ▼
┌──────────┐     ┌──────────┐     ┌──────────────┐
│  Search   │◀────│  Query   │◀────│ ElasticPress  │
│  Results  │     │  Builder │     │  Query        │
└──────────┘     └──────────┘     └──────────────┘
```

## 6. File Upload Flow

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Upload   │───▶│  Validate │───▶│  Process  │───▶│  Store    │
│  Request  │    │  Type/Size│    │  Resize   │    │  S3/CDN   │
└──────────┘    └──────────┘    └──────────┘    └──────────┘
                     │                               │
                     ▼                               ▼
               ┌──────────┐                   ┌──────────┐
               │  Reject   │                   │  Create   │
               │  File     │                   │  Attachment│
               └──────────┘                   │  Post      │
                                              └──────────┘
```
