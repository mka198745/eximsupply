# SK-009 — DevOps & Deployment

> **Tier:** L2 — Senior  
> **Criticality:** Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

CI/CD pipeline design, infrastructure-as-code, containerization, environment management, and zero-downtime deployment strategies for WordPress at enterprise scale.

## 2. Environment Architecture

| Environment | Purpose | Data | Access |
|-------------|---------|------|--------|
| **Local** | Developer workstation | Dummy/sampled | Developer only |
| **Dev** | Integration testing | Anonymized copy | Dev team |
| **Staging** | Pre-release validation | Sanitized production copy | QA + PM |
| **Production** | Live site | Live data | Restricted |
| **DR** | Disaster recovery | Replicated | DevOps only |

## 3. CI/CD Pipeline

### 3.1 Continuous Integration (per commit)
```
Commit → Lint (PHPCS + ESLint) → Static Analysis (PHPStan) →
Unit Tests (PHPUnit) → Build Assets (npm run build) →
Security Scan (Composer audit + Snyk) → Artifact
```

### 3.2 Continuous Deployment
```
Artifact → Deploy to Staging → Smoke Tests →
Integration Tests → Manual QA Sign-off →
Deploy to Production (Blue/Green or Rolling)
```

### 3.3 WordPress-Specific CI/CD
- Database: handle via migrations, not full sync
- Uploads: synced separately via `rsync` or S3
- Plugins/Themes: Composer-managed, never edit on server
- `wp-config.php`: environment-specific, generated from template
- Object cache flush: as part of deployment sequence
- Cron disable during deployment: `DISABLE_WP_CRON`

## 4. Infrastructure

### 4.1 Docker
- `Dockerfile` for custom PHP image
- `docker-compose.yml` for local: PHP, MySQL, Redis, Mailpit
- Multi-stage builds for production image
- Non-root user for runtime

### 4.2 Orchestration
- Kubernetes-ready manifests (Phase 3+)
- Horizontal Pod Autoscaler
- Readiness and liveness probes
- Resource limits and requests
- Pod disruption budgets

## 5. Monitoring & Observability

| Layer | Tool |
|-------|------|
| APM | New Relic / Datadog |
| Log aggregation | ELK / Grafana Loki |
| Uptime | UptimeRobot / Pingdom |
| Error tracking | Sentry |
| Metrics | Prometheus + Grafana |

## 6. Acceptance Criteria

- [ ] CI pipeline runs in <5 minutes
- [ ] Deployments complete with zero downtime
- [ ] Rollback possible in <2 minutes
- [ ] All secrets in vault, none in repository
- [ ] Docker Compose starts full environment in one command
