# DEV-007 — Database Standards

> **Version:** 1.0.0

---

## 1. Table Design Rules

### 1.1 When to Use Custom Tables
Use custom tables when data:
- Has relational integrity requirements (foreign keys)
- Is high-volume transactional data
- Requires complex reporting queries
- Has a lifecycle independent of WordPress posts/users
- Needs specific indexing beyond what postmeta offers

### 1.2 When to Use WordPress Tables
Use WordPress tables (`wp_posts`, `wp_postmeta`, `wp_users`) when data:
- Is content-managed (pages, blog posts)
- Benefits from WordPress query APIs
- Needs WordPress admin UI (list tables, edit screens)
- Benefits from caching (WP_Query cache)

## 2. Custom Table Standards

### 2.1 Naming
```
{$prefix}eximera_{plural_noun}

wp_eximera_shipments
wp_eximera_inspection_items
wp_eximera_carrier_rates
```

### 2.2 Column Standards
```sql
CREATE TABLE {$prefix}eximera_shipments (
    -- Primary key: always BIGINT UNSIGNED, auto-increment
    id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    
    -- Foreign keys to WordPress tables
    customer_id BIGINT UNSIGNED NOT NULL,
    supplier_id BIGINT UNSIGNED DEFAULT NULL,
    
    -- Business data — always with proper types, NOT NULL where applicable
    tracking_number VARCHAR(100) NOT NULL,
    status VARCHAR(30) NOT NULL DEFAULT 'pending',
    origin_port VARCHAR(10) NOT NULL COMMENT 'UN/LOCODE',
    destination_port VARCHAR(10) NOT NULL,
    cargo_description TEXT DEFAULT NULL,
    cargo_value DECIMAL(12,2) DEFAULT NULL COMMENT 'In USD',
    cargo_weight_kg DECIMAL(10,2) DEFAULT NULL,
    
    -- Dates — always UTC
    departure_date DATETIME DEFAULT NULL,
    estimated_arrival DATETIME DEFAULT NULL,
    actual_arrival DATETIME DEFAULT NULL,
    
    -- JSON for flexible data (MySQL 5.7+)
    metadata JSON DEFAULT NULL,
    
    -- Audit columns — on EVERY table
    created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    created_by BIGINT UNSIGNED DEFAULT NULL,
    updated_by BIGINT UNSIGNED DEFAULT NULL,
    
    -- Constraints
    PRIMARY KEY (id),
    UNIQUE KEY uk_tracking_number (tracking_number),
    KEY idx_customer_id (customer_id),
    KEY idx_supplier_id (supplier_id),
    KEY idx_status (status),
    KEY idx_created_at (created_at),
    CONSTRAINT fk_shipment_customer FOREIGN KEY (customer_id)
        REFERENCES {$prefix}users(ID) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
```

## 3. Indexing Rules

| Rule | Rationale |
|------|-----------|
| Index every foreign key | JOIN performance |
| Index every `WHERE` column | Query performance |
| Composite indexes for multi-column queries | Covering queries |
| No redundant indexes | Write performance |
| Prefix indexes for long VARCHAR | Space efficiency |
| `EXPLAIN` every new query | Verify index usage |
| Full-text indexes for search | `MATCH...AGAINST` |
| Spatial indexes for geo data | Location queries |

### Index Naming
```
PRIMARY KEY          → pk_{table}
UNIQUE KEY           → uk_{column_name}
INDEX (single)       → idx_{column_name}
INDEX (composite)    → idx_{col1}_{col2}
FOREIGN KEY          → fk_{table}_{referenced_table}
FULLTEXT             → ft_{column_name}
```

## 4. Migration Standards

### 4.1 Migration File Format
```
migrations/
├── 20260120_001_create_eximera_shipments.sql
├── 20260120_002_add_status_index.sql
├── 20260127_003_add_metadata_column.sql
└── rollback/
    ├── 20260120_001_drop_eximera_shipments.sql
    └── 20260120_002_drop_status_index.sql
```

### 4.2 Migration Template
```sql
-- Migration: 20260120_001_create_eximera_shipments
-- Author:    Lead Architect
-- Ticket:    EXIM-100
-- Phase:     2

CREATE TABLE IF NOT EXISTS {$prefix}eximera_shipments (
    -- ... columns ...
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ROLLBACK: DROP TABLE IF EXISTS {$prefix}eximera_shipments;
```

### 4.3 Migration Rules
- Every migration has a rollback
- Migrations are idempotent (safe to run twice)
- New columns: always nullable or have a DEFAULT value
- Never drop a column in a single migration (Phase 1: rename to `_deprecated`, Phase 2: drop)
- Data migrations logged with `WP_CLI::log()`
- Tested on staging with production volume data

## 5. Query Standards

### 5.1 Always Use Prepared Statements
```php
// ✅ CORRECT
$results = $wpdb->get_results(
    $wpdb->prepare(
        "SELECT id, tracking_number, status
         FROM {$wpdb->prefix}eximera_shipments
         WHERE status = %s
           AND customer_id = %d
         ORDER BY created_at DESC
         LIMIT %d",
        $status,
        $customer_id,
        $limit
    )
);

// ❌ WRONG — SQL injection vulnerability
$results = $wpdb->get_results(
    "SELECT * FROM {$wpdb->prefix}eximera_shipments
     WHERE status = '{$_GET['status']}'"
);
```

### 5.2 Query Optimization
```php
// ✅ Specify columns (not SELECT *)
SELECT id, tracking_number, status FROM ...

// ✅ LIMIT all queries that can return many rows
LIMIT 100

// ✅ Use IN() for small sets (<100 items), JOIN for large
WHERE id IN (1, 2, 3)

// ✅ Avoid NOT IN on large sets
// ❌ WHERE id NOT IN (SELECT ...) — use LEFT JOIN ... IS NULL instead

// ✅ Use EXISTS for subquery existence checks
WHERE EXISTS (SELECT 1 FROM ... WHERE ...)

// ✅ Use proper indexes — check with EXPLAIN
EXPLAIN SELECT ...
```

### 5.3 Write Operations
```php
// Insert
$wpdb->insert(
    "{$wpdb->prefix}eximera_shipments",
    [
        'tracking_number'  => $tracking_number,
        'status'           => 'pending',
        'customer_id'      => $customer_id,
    ],
    ['%s', '%s', '%d']
);

// Update
$wpdb->update(
    "{$wpdb->prefix}eximera_shipments",
    ['status' => 'in_transit'],
    ['id' => $shipment_id],
    ['%s'],
    ['%d']
);

// Delete (soft delete preferred)
$wpdb->update(
    "{$wpdb->prefix}eximera_shipments",
    ['status' => 'deleted', 'deleted_at' => current_time('mysql')],
    ['id' => $shipment_id],
    ['%s', '%s'],
    ['%d']
);
```

## 6. Character Set & Collation

```
charset:  utf8mb4            # Full Unicode (emoji, CJK, Arabic)
collation: utf8mb4_unicode_ci # Case-insensitive, accent-sensitive
engine:    InnoDB             # Transactions, row locking, FK support
```

## 7. Performance Guidelines

- Query cache: rely on Redis, not MySQL query cache (deprecated in MySQL 8.0)
- `wp_options` autoload: keep total <1MB
- Postmeta: avoid querying by meta_value without meta_key
- Clean up transients weekly: `DELETE FROM wp_options WHERE option_name LIKE '_transient_%' AND option_value < UNIX_TIMESTAMP()`
- Monitor slow queries: `slow_query_log = 1` and `long_query_time = 0.5`
