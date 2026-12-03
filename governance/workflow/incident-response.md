# WF-006 — Incident Response

> **Audience:** All On-Call  
> **Cadence:** On Trigger  
> **Version:** 1.0.0

---

## 1. Severity Levels

| Level | Definition | Response Time | Resolution Time | Escalation |
|-------|-----------|---------------|-----------------|------------|
| **SEV-0** | Complete outage, data breach | Immediate | 1 hour | CTO + CEO |
| **SEV-1** | Major feature down, no workaround | 15 min | 4 hours | CTO |
| **SEV-2** | Partial degradation, workaround exists | 1 hour | 24 hours | Lead Architect |
| **SEV-3** | Minor issue, low impact | 4 hours | Next sprint | Team Lead |

## 2. Incident Response Flow

```
┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐   ┌──────────┐
│  Detect   │──▶│  Triage   │──▶│  Contain  │──▶│  Resolve  │──▶│  Review   │
└──────────┘   └──────────┘   └──────────┘   └──────────┘   └──────────┘
```

### 2.1 Detect
Sources: Monitoring alerts, user reports, team observation, automated checks.

### 2.2 Triage (15 min target)
1. Confirm the incident is real
2. Determine severity (SEV-0 to SEV-3)
3. Assign Incident Commander (IC)
4. Open incident channel (#incident-{date})
5. Notify stakeholders per severity

### 2.3 Contain
1. Stop the bleeding — rollback, disable feature, block IP
2. Preserve evidence — logs, screenshots, database snapshots
3. Communicate status to stakeholders

### 2.4 Resolve
1. Identify root cause
2. Implement fix
3. Test fix
4. Deploy fix (expedited process for SEV-0/SEV-1)
5. Verify resolution
6. Resume normal operations

### 2.5 Review (Post-Mortem)
Within 24 hours (SEV-0/SEV-1) or 5 days (SEV-2):
1. Timeline of events
2. Root cause analysis (5 Whys)
3. Impact assessment
4. What went well
5. What went wrong
6. Action items (with assignee and due date)

## 3. Roles During Incident

| Role | Responsibility |
|------|---------------|
| **Incident Commander (IC)** | Coordinates response, makes decisions |
| **Technical Lead** | Diagnoses and implements fix |
| **Communications** | Updates stakeholders, manages external comms |
| **Scribe** | Documents timeline and actions |

## 4. Communication Template

### 4.1 Incident Declaration
```
🚨 INCIDENT DECLARED — SEV-{level}
Title: [Brief description]
Impact: [What users are experiencing]
Scope: [Affected systems/regions]
IC: [Name]
Channel: #incident-{date}
Next update: [Time or "On resolution"]
```

### 4.2 Status Update (every 30 min for SEV-0/SEV-1)
```
📢 UPDATE — SEV-{level} — [Brief title]
Status: [Investigating / Resolving / Resolved]
Progress: [What we know / What we've done]
ETA: [Estimated resolution time]
```

### 4.3 Resolution
```
✅ RESOLVED — SEV-{level} — [Brief title]
Duration: [Start to end]
Impact: [Summary of user impact]
Root Cause: [Brief explanation]
Fix: [What was done]
Post-Mortem: [Link to document / scheduled date]
```

## 5. WordPress-Specific Incident Scenarios

### 5.1 Site Down (White Screen of Death)
1. Enable WP_DEBUG: `wp config set WP_DEBUG true --type=constant`
2. Check error logs: `tail -n 50 /var/log/php/error.log`
3. Disable plugins: rename `plugins/` → `plugins-disabled/`
4. Switch theme: `wp theme activate twentytwentyfive`
5. Revert to last known good deployment

### 5.2 Database Connection Error
1. Verify MySQL/MariaDB is running
2. Check connection limits: `SHOW PROCESSLIST;`
3. Verify credentials in `wp-config.php`
4. Check disk space: `df -h`
5. Failover to replica if primary is down

### 5.3 Malware / Defacement
1. Take site offline immediately
2. Take database and file system snapshots
3. Scan with Wordfence / Sucuri
4. Restore from clean backup
5. Change all credentials
6. Patch vulnerability
7. File integrity audit

### 5.4 DDoS Attack
1. Enable CDN DDoS protection (Cloudflare "Under Attack" mode)
2. Rate limit at WAF level
3. Block offending IP ranges
4. Scale infrastructure (if auto-scaling)
5. Contact hosting provider

## 6. On-Call Rotation

- Weekly rotation
- Primary + Secondary on-call
- Handoff: Monday 10:00 with 30-min overlap
- On-call engineer has no sprint commitments
