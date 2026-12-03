# WF-002 — Code Review Workflow

> **Audience:** All Engineers  
> **Cadence:** Per Pull Request  
> **Version:** 1.0.0

---

## 1. Pull Request Lifecycle

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  Create   │───▶│   Automated │───▶│  Review   │───▶│  Address  │───▶│  Merge   │
│    PR     │    │   Checks   │    │  Process  │    │  Feedback │    │    PR    │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
                      │               │               │               │
                      ▼               ▼               ▼               ▼
                 Fail → Fix      Request        Re-review       Delete
                                 Changes        Required        Branch
```

## 2. PR Template

```markdown
## Description
[Brief description of changes]

## Type
- [ ] Feature
- [ ] Bugfix
- [ ] Hotfix
- [ ] Refactor
- [ ] Documentation

## Ticket
Closes EXIM-XXX

## Checklist
- [ ] Code follows Coding Standards (RL-001)
- [ ] Naming follows Conventions (RL-002)
- [ ] Unit tests added/updated
- [ ] All tests passing locally
- [ ] No debug/logging code
- [ ] Security review (input/output/db) complete
- [ ] Accessibility verified
- [ ] Performance impact assessed
- [ ] Documentation updated

## Screenshots (if UI change)
[Before / After]

## Testing Instructions
1. [Step 1]
2. [Step 2]

## Rollback Plan
[How to revert if needed]
```

## 3. Review Flow

### 3.1 Author Responsibilities
1. Self-review before requesting review
2. Run all checks locally: `composer lint && composer test && npm run lint && npm test`
3. Fill complete PR template
4. Assign appropriate reviewers
5. Respond to all comments (even if just 👍)
6. Re-request review after addressing feedback

### 3.2 Reviewer Responsibilities
1. Review within 4 business hours (SLA)
2. Use review checklist (RL-004)
3. Be specific in feedback — link to standards
4. Distinguish between **blocking** and **suggestions**:
   - 🔴 **Blocking**: Must fix (security, standards violation, bug)
   - 🟡 **Suggestion**: Should consider (better approach)
   - 🟢 **Nit**: Optional (style preference)
5. Approve only when all blocking issues resolved

### 3.3 Comment Convention
```markdown
🔴 [Blocking] SQL query at line 42 doesn't use $wpdb->prepare(). This is a security violation per RL-003 Section 1.5.

🟡 [Suggestion] Consider extracting this logic into a service class for better testability.

🟢 [Nit] Variable name `$d` could be more descriptive — maybe `$shipment_date`?
```

## 4. Review Time SLA

| PR Size | First Review | Resolution |
|---------|-------------|------------|
| XS (<50 lines) | 2 hours | 4 hours |
| S (50-200) | 4 hours | 1 business day |
| M (200-500) | 1 business day | 2 business days |
| L (500-1000) | 1.5 business days | 3 business days |

## 5. Stale PR Policy

- No activity for 3 days → Reminder
- No activity for 5 days → Escalate to Lead
- No activity for 7 days → Close PR (reopen if needed)

## 6. Merge Criteria (All Must Pass)
- [ ] All CI checks green
- [ ] Required approvals obtained
- [ ] All discussions resolved
- [ ] Branch up-to-date with target
- [ ] No merge conflicts
