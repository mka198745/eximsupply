# WF-005 — Release Management

> **Audience:** PM + Leads  
> **Cadence:** Per Release Cycle  
> **Version:** 1.0.0

---

## 1. Release Cadence

| Release Type | Frequency | Scope | Example |
|-------------|-----------|-------|---------|
| **Patch** | As needed (hotfix) | Bug fixes only | v1.0.1 |
| **Minor** | Every 2 weeks | New features, non-breaking | v1.1.0 |
| **Major** | Per phase milestone | Breaking changes | v2.0.0 |

## 2. Release Lifecycle

```
┌─────────────┐    ┌─────────────┐    ┌─────────────┐    ┌─────────────┐
│  Planning    │───▶│  Development │───▶│  Stabilization│───▶│  Release    │
│  (Sprint 0)  │    │  (Sprints)  │    │  (Last Sprint)│    │  (Deploy)   │
└─────────────┘    └─────────────┘    └─────────────┘    └─────────────┘
```

### 2.1 Planning Phase (Sprint before dev starts)
- Feature scoping and prioritization
- Technical specification writing
- Design mockup completion
- Dependency identification
- Risk assessment

### 2.2 Development Phase (Sprints 1 to N-1)
- Feature implementation per sprint
- Continuous code review
- Continuous QA on dev/staging
- Mid-sprint backlog refinement

### 2.3 Stabilization Phase (Last sprint)
- Feature freeze — no new features
- Bug fixing only
- Full regression testing
- Performance testing
- Accessibility audit
- Security review
- Documentation finalization
- UAT with stakeholders

### 2.4 Release Phase
- Release candidate tagged
- Final sign-off (PM + Lead Architect)
- Deployment to production
- Post-release monitoring
- Release retrospective

## 3. Version Numbering (SemVer)

```
v{MAJOR}.{MINOR}.{PATCH}

MAJOR: Breaking changes, phase transitions
MINOR: New features, backward compatible
PATCH: Bug fixes, security patches
```

### 3.1 Phase Version Mapping

| Phase | Version Range | Description |
|-------|--------------|-------------|
| Phase 1 | v1.0.0 – v1.9.x | Corporate Website |
| Phase 2 | v2.0.0 – v2.9.x | Customer Portal |
| Phase 3 | v3.0.0 – v3.9.x | Supplier Portal |
| Phase 4 | v4.0.0 – v4.9.x | AI Platform |

## 4. Release Artifacts

Every release must include:
- [ ] Release notes (CHANGELOG.md)
- [ ] Database migration scripts
- [ ] Updated API documentation
- [ ] Updated user documentation
- [ ] Deployment runbook
- [ ] Rollback runbook
- [ ] Security assessment
- [ ] Performance benchmark results

## 5. CHANGELOG Format

```markdown
# Changelog — EXIMERA TRADE

## [v1.1.0] — 2026-02-03

### Added
- Logistics: Real-time container tracking (EXIM-123)
- Inspection: AQL calculator tool (EXIM-124)
- Homepage: Case studies carousel (EXIM-125)

### Changed
- Navigation: Mega menu for Services (EXIM-130)
- Performance: Lazy loading for below-fold images (EXIM-131)

### Fixed
- Contact form: Email validation for non-Latin characters (EXIM-140)
- Mobile: Navigation overflow on small screens (EXIM-141)

### Security
- Updated WordPress to 6.5.2 (security release)
- Patched JWT library CVE-2026-XXXXX

### Deprecated
- Legacy tracking endpoint `/v1/track` → use `/v2/tracking`
```

## 6. Release Checklist

### Pre-Release
- [ ] All sprint features complete (Definition of Done)
- [ ] All P0/P1 bugs fixed
- [ ] Regression tests passing
- [ ] Performance benchmarks within budget
- [ ] Security scan clean
- [ ] Accessibility audit passed
- [ ] Documentation updated
- [ ] Release notes drafted
- [ ] Stakeholder demo completed

### Release Day
- [ ] Team notified (Slack #deployments)
- [ ] Deployment window confirmed
- [ ] Backup created
- [ ] Deployment executed
- [ ] Smoke tests passed
- [ ] Monitoring alert thresholds confirmed
- [ ] Release notes published

### Post-Release
- [ ] 15-min monitoring period completed
- [ ] 24-hour monitoring completed
- [ ] Release retrospective scheduled
- [ ] Metrics: deployment duration, incidents, rollbacks
