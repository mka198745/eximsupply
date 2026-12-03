# SK-008 — Database Architecture

> **Tier:** L3 — Lead Architect  
> **Criticality:** Mission-Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

Enterprise database architecture for WordPress at scale: schema design, indexing strategy, query optimization, replication topology, and data lifecycle management.

## 2. WordPress Database Schema

### 2.1 Default Tables Strategy
- Custom table prefix (not `wp_`)
- `wp_options`: autoload audit, transient cleanup cron
- `wp_postmeta`: index on `meta_key` + `meta_value` for common queries
- `wp_posts`: careful use of `post_status` in queries
- `wp_usermeta`: same indexing discipline as postmeta

### 2.2 Custom Tables
When data doesn't fit WordPress meta paradigm:
- Relational integrity needed (foreign keys)
- High-volume transactional data
- Complex reporting queries
- Data that outlives post/user lifecycle

### 2.3 EXIMERA Custom Table Inventory

| Table | Purpose | Phase |
|-------|---------|-------|
| `eximera_shipments` | Shipment master record | Phase 2 |
| `eximera_shipment_milestones` | Tracking events | Phase 2 |
| `eximera_inspections` | Quality inspection records | Phase 2 |
| `eximera_inspection_items` | Individual test results | Phase 2 |
| `eximera_suppliers` | Supplier profiles (beyond user meta) | Phase 3 |
| `eximera_factory_audits` | Audit records and scores | Phase 2 |
| `eximera_customs_declarations` | Customs filing records | Phase 2 |
| `eximera_warehouse_inventory` | WMS inventory snapshots | Phase 3 |
| `eximera_insurance_certificates` | Insurance policy records | Phase 2 |
| `eximera_api_logs` | Integration audit trail | Phase 2 |

## 3. Indexing Strategy

- Every foreign key column indexed
- Composite indexes for common query patterns
- Covering indexes for read-heavy queries
- No redundant indexes (use `EXPLAIN` to verify)
- Full-text indexes for search fields
- Spatial indexes for location-based queries (warehouse proximity)

## 4. High Availability

### 4.1 Replication Topology
```
Primary (Write) ──→ Replica 1 (Read)
                ──→ Replica 2 (Read + Reporting)
                ──→ Replica 3 (Backup source)
```

### 4.2 Read/Write Splitting
- HyperDB or LudicrousDB sharding
- Read queries routed to replicas
- Write queries + read-after-write to primary
- Lag monitoring with alert threshold

### 4.3 Backup Strategy
- Point-in-time recovery (PITR) with binlog
- Hourly snapshots retained 24 hours
- Daily backups retained 30 days
- Weekly backups retained 1 year (encrypted, offsite)
- Quarterly restore drill

## 5. Query Standards

- All queries through `$wpdb->prepare()` — NO EXCEPTIONS
- No `SELECT *` — always specify columns
- `LIMIT` on all unbounded queries
- Avoid `post__not_in` for large sets (>100)
- Use `EXPLAIN` on queries touching >1000 rows
- Cache query results where appropriate

## 6. Acceptance Criteria

- [ ] Custom tables properly normalized to 3NF
- [ ] All foreign key columns indexed
- [ ] Read/write split tested with 100ms replica lag
- [ ] Backup restore tested within 4-hour RTO
- [ ] No query scans >1000 rows without index
