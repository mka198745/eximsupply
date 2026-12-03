# EXIMERA NEXUS — Development Standards Index

> **Document Version:** 1.0.0  
> **Last Updated:** 2026-01-20  
> **Owner:** Lead WordPress Enterprise Architect  
> **Status:** Active

---

## Purpose

This folder defines all development standards — how code is written, structured, tested, documented, and generated — across the EXIMERA NEXUS ecosystem.

---

## Standards Documents

| ID | Document | Scope |
|----|----------|-------|
| DEV-001 | [PHP Development Standards](php-standards.md) | PHP 8.3+, OOP, SOLID, WP standards |
| DEV-002 | [JavaScript Standards](javascript-standards.md) | TypeScript, React, WordPress i18n JS |
| DEV-003 | [CSS Standards](css-standards.md) | Tailwind, BEM, logical properties |
| DEV-004 | [Testing Standards](testing-standards.md) | PHPUnit, Jest, E2E, coverage gates |
| DEV-005 | [Documentation Standards](documentation-standards.md) | PHPDoc, README, inline docs |
| DEV-006 | [File Generation Standards](file-generation-standards.md) | File templates, naming, dependencies |
| DEV-007 | [Database Standards](database-standards.md) | Schema design, migrations, queries |
| DEV-008 | [Error Handling](error-handling.md) | Exceptions, logging, user-facing errors |
| DEV-009 | [Version Control Standards](version-control-standards.md) | Git, branches, commits, PRs |

---

## Core Principles

1. **WordPress First** — Follow WordPress APIs, not circumvent them
2. **PHP 8.3+** — Use typed properties, enums, readonly, match expressions
3. **OOP with DI** — Classes, interfaces, dependency injection
4. **SOLID** — Five principles govern all code design
5. **PSR-12** — PHP code style (with WordPress extensions)
6. **Test First** — Write tests before or alongside code
7. **Document Everything** — No undocumented public API
8. **Security Always** — Never trust input, always escape output
