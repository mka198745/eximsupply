# RL-006 — Deployment Rules

> **Level:** L1 — Security  
> **Enforcement:** Automated (pipeline gates)  
> **Version:** 1.0.0

---

## 1. Deployment Gate Checklist

### 1.1 Pre-Deployment Gates (Automated)
- [ ] All CI checks pass (lint, static analysis, tests)
- [ ] Security scan clean (Composer audit, WPScan, dependency check)
- [ ] Performance budget met (Lighthouse CI)
- [ ] Database migrations tested on staging
- [ ] No unresolved merge conflicts
- [ ] Release notes drafted

### 1.2 Manual QA Gate (Staging)
- [ ] Smoke test: critical paths functional
- [ ] Regression test: existing features intact
- [ ] Cross-browser: Chrome, Firefox, Safari, Edge
- [ ] Mobile responsiveness: iOS Safari, Android Chrome
- [ ] Accessibility: WCAG 2.1 AA quick audit
- [ ] Multilingual: all active languages render correctly

### 1.3 Deployment Approval
| Environment | Approver |
|-------------|----------|
| Dev | Developer (self-serve) |
| Staging | QA Lead |
| Production | Lead Architect + Product Owner |

## 2. Zero-Downtime Deployment Process

### 2.1 Sequence
```
1. Enable maintenance mode (if DB migration required)
2. Deploy code (atomic symlink swap or blue/green)
3. Run database migrations
4. Flush object cache (Redis)
5. Flush page cache (CDN/Nginx)
6. Disable maintenance mode
7. Smoke test production
8. Monitor error rates for 15 minutes
```

### 2.2 Rollback Process
```
1. Trigger rollback (automated or manual)
2. Revert code to previous release
3. Run database rollback migration (if applicable)
4. Flush all caches
5. Verify site functionality
6. Post-incident review
```

## 3. Deployment Windows

| Environment | Window | Frequency |
|-------------|--------|-----------|
| Dev | Anytime | Continuous |
| Staging | Business hours | Per PR merge |
| Production (minor) | Tue–Thu, 10:00–14:00 UTC | Weekly |
| Production (major) | Tue–Thu, 10:00–14:00 UTC | Bi-weekly |
| Hotfix | Anytime | As needed |

**No production deployments on Friday, weekends, or holidays** (except hotfixes with CTO approval).

## 4. Database Migration Rules

- All schema changes via migration files (not manual SQL)
- Migration files versioned and stored in `migrations/`
- Every migration must have a corresponding rollback
- Migrations tested on staging with production data volume
- Backward compatibility: new columns nullable or with defaults
- No destructive changes without 2-phase migration plan

### 4.1 Migration File Convention
```
migrations/
├── 20260120_001_create_eximera_shipments.sql
├── 20260120_002_add_status_index.sql
├── 20260120_003_seed_carrier_data.sql
└── rollback/
    ├── 20260120_001_drop_eximera_shipments.sql
    ├── 20260120_002_drop_status_index.sql
    └── 20260120_003_truncate_carrier_data.sql
```

## 5. Monitoring Post-Deployment

| Metric | Watch Period | Alert Threshold |
|--------|-------------|----------------|
| Error rate | 15 min | >2x baseline |
| Response time | 15 min | >3x baseline |
| 5xx errors | 15 min | Any |
| Failed logins | 30 min | >10x baseline |
| CPU/Memory | 30 min | >90% |
| Cache hit rate | 30 min | <80% |

## 6. Emergency Hotfix Process

1. Issue detected and confirmed
2. CTO or Lead Architect notified
3. Hotfix branch created from `main`
4. Fix implemented with minimal changes
5. Single reviewer approval (expedited)
6. CI passes (critical gates only)
7. Deploy to production
8. Post-mortem within 24 hours
9. Forward-port fix to active release branch
