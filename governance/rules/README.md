# EXIMERA TRADE — Project Rules Index

> **Document Version:** 1.0.0  
> **Last Updated:** 2026-01-20  
> **Owner:** Lead WordPress Enterprise Architect  
> **Status:** Active

---

## Purpose

This folder defines the non-negotiable rules that govern every line of code, every commit, every deployment, and every architectural decision in the EXIMERA TRADE project. Rules are enforced via automated tooling where possible and manual review where necessary.

---

## Rule Hierarchy

```
Level 1: SECURITY — Violation = Immediate rollback + incident report
Level 2: COMPLIANCE — Violation = Blocked merge
Level 3: QUALITY — Violation = Flagged for correction
Level 4: STYLE — Violation = Warning
```

---

## Rule Documents

| ID | Document | Level | Enforcement |
|----|----------|-------|-------------|
| RL-001 | [Coding Standards](coding-standards.md) | L3 — Quality | Automated (PHPCS, ESLint) |
| RL-002 | [Naming Conventions](naming-conventions.md) | L3 — Quality | Automated + Review |
| RL-003 | [Security Policies](security-policies.md) | L1 — Security | Automated + Audit |
| RL-004 | [Code Review Process](review-process.md) | L2 — Compliance | Manual |
| RL-005 | [Git Workflow](git-workflow.md) | L2 — Compliance | Automated (branch protection) |
| RL-006 | [Deployment Rules](deployment-rules.md) | L1 — Security | Automated (pipeline gates) |
| RL-007 | [Compliance Requirements](compliance-requirements.md) | L1 — Security | Audit |

---

## Enforcement Matrix

| Tool | What It Enforces | Stage |
|------|-----------------|-------|
| PHP_CodeSniffer | PHP coding standards | Pre-commit / CI |
| ESLint | JavaScript standards | Pre-commit / CI |
| Stylelint | CSS standards | CI |
| PHPStan | PHP type safety | CI |
| Composer Audit | Dependency vulnerabilities | CI |
| GitGuardian | Secret detection | Pre-commit / CI |
| SonarQube | Code quality gates | CI |

---

## Exception Process

Any deviation from rules requires:
1. Written justification in a GitHub Issue
2. Architecture team approval (L3 quorum)
3. Temporary exception with expiry date
4. Remediation plan documented
