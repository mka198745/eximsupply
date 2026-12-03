# EXIMERA TRADE — Project Workflows Index

> **Document Version:** 1.0.0  
> **Last Updated:** 2026-01-20  
> **Owner:** Lead WordPress Enterprise Architect  
> **Status:** Active

---

## Purpose

This folder defines all operational workflows that govern how the EXIMERA TRADE team develops, tests, deploys, and maintains the platform. Workflows are living documents — updated as processes evolve.

---

## Workflow Documents

| ID | Document | Audience | Cadence |
|----|----------|----------|---------|
| WF-001 | [Development Lifecycle](development-lifecycle.md) | All engineers | Per sprint |
| WF-002 | [Code Review Workflow](code-review-workflow.md) | All engineers | Per PR |
| WF-003 | [Testing Workflow](testing-workflow.md) | QA + Engineers | Per feature |
| WF-004 | [Deployment Workflow](deployment-workflow.md) | DevOps + Leads | Per release |
| WF-005 | [Release Management](release-management.md) | PM + Leads | Per release cycle |
| WF-006 | [Incident Response](incident-response.md) | All on-call | On trigger |

---

## Workflow State Diagram

```
Idea → Backlog → Spec Ready → In Progress → Code Review →
QA → UAT → Release Ready → Deployed → Done
                    ↑                           ↓
                    └── Bug / Rollback ←── Monitoring
```

---

## Roles & Responsibilities

| Role | Workflow Responsibilities |
|------|--------------------------|
| **Product Owner** | Backlog prioritization, UAT sign-off |
| **Lead Architect** | Technical spec approval, architecture review |
| **Senior Engineer** | Implementation, code review, mentoring |
| **QA Engineer** | Test case creation, regression testing, sign-off |
| **DevOps Engineer** | Pipeline management, deployment, monitoring |
| **Security Lead** | Security review, incident response lead |

---

## Sprint Cadence

| Event | Duration | Frequency |
|-------|----------|-----------|
| Sprint | 2 weeks | Continuous |
| Daily Standup | 15 min | Daily |
| Sprint Planning | 2 hours | Sprint start |
| Backlog Refinement | 1 hour | Mid-sprint |
| Sprint Review / Demo | 1 hour | Sprint end |
| Sprint Retrospective | 1 hour | Sprint end |
