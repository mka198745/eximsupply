# RL-005 — Git Workflow

> **Level:** L2 — Compliance  
> **Enforcement:** Automated (branch protection rules)  
> **Version:** 1.0.0

---

## 1. Branching Strategy

### 1.1 Trunk-Based Development
```
main (production)
  ├── release/v1.0.0
  │     ├── feature/EXIM-123-shipment-tracking
  │     └── feature/EXIM-124-inspection-module
  ├── hotfix/EXIM-200-critical-bug
  └── release/v1.1.0
```

### 1.2 Branch Types

| Branch | Pattern | Source | Merges To | Lifespan |
|--------|---------|--------|-----------|----------|
| `main` | `main` | — | — | Permanent |
| Release | `release/v{X}.{Y}.{Z}` | `main` | `main` | Until released |
| Feature | `feature/{TICKET}-{description}` | release | release | Until merged |
| Bugfix | `bugfix/{TICKET}-{description}` | release | release | Until merged |
| Hotfix | `hotfix/{TICKET}-{description}` | `main` | `main` + release | Until merged |

### 1.3 Branch Protection Rules (main)
- [ ] Require pull request before merging
- [ ] Require approvals (2 for main)
- [ ] Dismiss stale approvals on new commits
- [ ] Require status checks to pass
- [ ] Require linear history (no merge commits — squash or rebase)
- [ ] Block force push
- [ ] Block branch deletion

## 2. Commit Conventions

### 2.1 Conventional Commits
```
<type>(<scope>): <description>

[optional body]

[optional footer with ticket reference]
```

### 2.2 Types
| Type | Usage |
|------|-------|
| `feat` | New feature |
| `fix` | Bug fix |
| `docs` | Documentation |
| `style` | Formatting, whitespace (no logic change) |
| `refactor` | Code restructuring (no feature/fix) |
| `perf` | Performance improvement |
| `test` | Adding or updating tests |
| `chore` | Maintenance, dependencies |
| `security` | Security fix or hardening |
| `ci` | CI/CD changes |
| `build` | Build system changes |

### 2.3 Scope Convention
```
feat(logistics): add real-time container tracking
fix(inspection): correct AQL sample size calculation for Level II
security(auth): implement JWT refresh token rotation
docs(api): add shipment endpoint documentation
chore(deps): update wpackagist-plugin/wordpress-seo to 23.0
refactor(procurement): extract PO workflow into service class
```

### 2.4 Ticket Reference
```
feat(warehouse): add cycle count workflow

Closes EXIM-245
```

## 3. Merge Strategy

| Branch Into | Strategy | Rationale |
|-------------|----------|-----------|
| feature → release | Squash & merge | Clean single commit per feature |
| release → main | Rebase & merge | Linear history |
| hotfix → main | Squash & merge | Atomic hotfix |
| hotfix → release | Cherry-pick | Forward-port fix |

## 4. Tagging

```
v1.0.0    # Production release
v1.0.1    # Hotfix/patch
v1.1.0    # Minor release (new features, backward compatible)
v2.0.0    # Major release (breaking changes)
```

Tags follow SemVer 2.0.0 strictly.

## 5. Forbidden Actions

- ❌ Direct commits to `main`
- ❌ Force push to any shared branch
- ❌ Merge without passing CI
- ❌ Commit secrets or sensitive files
- ❌ Rewriting history of shared branches
- ❌ `git add .` without reviewing
- ❌ Committing large binary files (>1MB) — use Git LFS
