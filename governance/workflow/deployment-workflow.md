# WF-004 — Deployment Workflow

> **Audience:** DevOps + Leads  
> **Cadence:** Per Release  
> **Version:** 1.0.0

---

## 1. Deployment Pipeline

```
┌─────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌────────────┐
│  Build   │──▶│  Deploy   │──▶│  Smoke    │──▶│  Deploy   │──▶│  Verify &   │
│ Artifact │   │  Staging  │   │  Tests    │   │  Prod     │   │  Monitor    │
└─────────┘   └──────────┘   └──────────┘   └──────────┘   └────────────┘
                                    │                              │
                                    ▼                              ▼
                              Fail → Fix                   Alert → Rollback
```

## 2. Build Artifact

### 2.1 What Gets Built
```
artifact/
├── wordpress/                 # WordPress core (Composer)
├── wp-content/
│   ├── plugins/               # Composer dependencies
│   │   └── eximera-*/         # Custom plugins (built)
│   ├── themes/
│   │   └── eximera/           # Custom theme (npm build)
│   └── uploads/               # NOT in artifact (synced separately)
├── wp-config.template.php     # Environment-aware config
└── migrations/                # Database migrations
```

### 2.2 Build Commands
```bash
# PHP
composer install --no-dev --optimize-autoloader

# Theme assets
cd wp-content/themes/eximera
npm ci
npm run build

# Plugin assets (per plugin if needed)
for plugin in wp-content/plugins/eximera-*; do
  [ -f "$plugin/package.json" ] && (cd "$plugin" && npm ci && npm run build)
done
```

## 3. Deployment Steps

### 3.1 Pre-Deployment
```bash
# 1. Verify all CI checks pass
# 2. Verify staging is healthy
# 3. Notify team in Slack (#deployments)
# 4. Tag release: git tag -a v1.0.0 -m "Release v1.0.0"
```

### 3.2 Deploy to Production
```bash
# 1. Enable maintenance mode
wp maintenance-mode activate --skip-plugins --skip-themes

# 2. Deploy artifact (atomic symlink swap)
ln -sfn /var/www/releases/20260120-001 /var/www/current

# 3. Run database migrations
wp eximera migrate --version=latest

# 4. Flush caches
wp cache flush
wp rewrite flush

# 5. Disable maintenance mode
wp maintenance-mode deactivate

# 6. Verify
curl -s -o /dev/null -w "%{http_code}" https://eximeratrade.com | grep 200
```

### 3.3 Post-Deployment Verification
```bash
# Smoke test critical paths
curl -s https://eximeratrade.com/wp-json/eximera/v1/health | grep '"status":"ok"'
curl -s https://eximeratrade.com/ | grep -q '<html'
curl -s https://eximeratrade.com/tr/ | grep -q '<html'

# Check error logs (last 5 min)
tail -n 100 /var/log/nginx/error.log | grep "$(date +%d/%b/%Y:%H:%M)"

# Monitor for 15 minutes
watch -n 30 'wp option get eximera_error_count'
```

## 4. Rollback Procedure

### 4.1 Automated Rollback Triggers
- Error rate exceeds 2x baseline within 5 minutes
- 5xx error rate exceeds 1%
- Health check fails 3 consecutive times
- CPU/Memory >95% for 2 minutes

### 4.2 Manual Rollback
```bash
# 1. Enable maintenance mode
wp maintenance-mode activate

# 2. Revert symlink to previous release
ln -sfn /var/www/releases/20260119-002 /var/www/current

# 3. Rollback database migration
wp eximera migrate --rollback --version=previous

# 4. Flush caches
wp cache flush

# 5. Disable maintenance mode
wp maintenance-mode deactivate

# 6. Verify
# 7. Notify team of rollback
# 8. Post-mortem within 24 hours
```

## 5. Deployment Communication

### 5.1 Slack Notifications
```
#deployments channel:
- 🔵 Deployment Started: v1.2.0 to staging
- 🟢 Deployment Succeeded: v1.2.0 to staging (5m 23s)
- 🟡 Rollback Initiated: v1.2.0 → v1.1.9 (reason)
- 🔴 Deployment Failed: v1.2.0 to production (error details)
```

### 5.2 Deployment Log
Every deployment logged to `deployments.json`:
```json
{
  "version": "v1.2.0",
  "environment": "production",
  "timestamp": "2026-01-20T14:00:00Z",
  "deployer": "ci-pipeline",
  "duration_seconds": 45,
  "status": "success",
  "commit": "abc123def",
  "migrations": ["20260120_004", "20260120_005"]
}
```
