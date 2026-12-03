# RL-004 — Code Review Process

> **Level:** L2 — Compliance  
> **Enforcement:** Manual (enforced by branch protection)  
> **Version:** 1.0.0

---

## 1. Review Requirements

### 1.1 Minimum Approvals
| Change Type | Min Approvers | Required Roles |
|-------------|---------------|----------------|
| Hotfix | 1 | Any Senior+ |
| Bugfix (non-critical) | 1 | Any Senior+ |
| Feature (minor) | 1 | Senior in domain |
| Feature (major) | 2 | Domain Senior + Lead |
| Architecture change | 2 | 2x Lead (Architecture) |
| Security-related | 2 | Security Lead + Architect |
| Database schema change | 2 | Database Architect + Lead |

### 1.2 Reviewer Pool
- Reviewer must not be the author
- At least one reviewer with domain expertise
- For Phase 1: minimum 1 Senior PHP + 1 Senior Frontend for cross-stack changes

## 2. Review Checklist

### 2.1 Security Review (Mandatory — All PRs)
- [ ] All user input validated and sanitized
- [ ] All output properly escaped for context
- [ ] All DB queries use `$wpdb->prepare()` or equivalent
- [ ] All forms/actions have nonce verification
- [ ] All sensitive operations check capabilities
- [ ] No secrets, API keys, passwords in code
- [ ] New endpoints have permission callbacks

### 2.2 Code Quality Review
- [ ] Follows [Coding Standards](coding-standards.md)
- [ ] Follows [Naming Conventions](naming-conventions.md)
- [ ] DocBlocks complete and accurate
- [ ] No commented-out code
- [ ] No debug/logging code (`console.log`, `var_dump`, `error_log`)
- [ ] No TODO without linked ticket
- [ ] Complexity acceptable (≤10 cyclomatic per function)

### 2.3 Performance Review
- [ ] Queries indexed and efficient
- [ ] Caching implemented where appropriate
- [ ] No N+1 query patterns
- [ ] Asset sizes within budget
- [ ] No render-blocking resources added

### 2.4 Testing Review
- [ ] Unit tests cover new logic (>80%)
- [ ] Happy path and error path tested
- [ ] Edge cases documented and tested
- [ ] No broken existing tests

## 3. Review Flow

```
Author submits PR →
Automated checks run (lint, test, security scan) →
Author assigns reviewers →
Reviewers complete checklist →
Reviewers approve or request changes →
Author addresses feedback →
Re-review if needed →
PR merged by author after approvals
```

## 4. PR Size Limits

| Size | Lines Changed | Expected Review Time |
|------|--------------|---------------------|
| XS | <50 | 15 min |
| S | 50–200 | 30 min |
| M | 200–500 | 1 hour |
| L | 500–1000 | 2 hours |
| XL | >1000 | Must be split |

**XL PRs require pre-approval from Architecture Lead.**

## 5. Feedback Culture

- **Be constructive, not critical** — focus on code, not person
- **Explain why** — link to standard, not personal preference
- **Suggest, don't demand** — use "Consider..." for stylistic suggestions
- **Respond within 4 business hours** — SLA for review turnaround
- **Praise good solutions** — positive reinforcement matters
