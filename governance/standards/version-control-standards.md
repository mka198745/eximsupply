# DEV-009 — Version Control Standards

> **Version:** 1.0.0

---

## 1. Repository Structure

```
eximera-nexus/
├── .git/
├── .gitignore
├── .gitattributes
├── .github/
│   ├── workflows/                 # CI/CD pipelines
│   │   ├── ci.yml
│   │   ├── deploy-staging.yml
│   │   └── deploy-production.yml
│   ├── CODEOWNERS                 # Required reviewers per path
│   ├── PULL_REQUEST_TEMPLATE.md
│   └── ISSUE_TEMPLATE/
│       ├── bug_report.md
│       └── feature_request.md
├── config/                        # Environment configs
├── web/                           # WordPress root
├── governance/                    # ← ALL GOVERNANCE FILES
├── composer.json
├── composer.lock                  # COMMITTED
├── package.json
├── package-lock.json              # COMMITTED
└── README.md
```

## 2. .gitignore

```gitignore
# Environment
.env
.env.local
.env.*.local

# WordPress
web/wp/
web/wp-content/uploads/

# Dependencies
vendor/
node_modules/

# Build
dist/
build/
*.css.map
*.js.map

# IDE
.vscode/
.idea/
*.sublime-workspace

# OS
.DS_Store
Thumbs.db

# Secrets (absolute block)
*.pem
*.key
*-private.*

# Logs
*.log
error_log

# Local
wp-cli.local.yml
```

## 3. .gitattributes

```
# Auto-detect text files, normalize line endings
* text=auto

# Specific line endings
*.php text eol=lf
*.ts text eol=lf
*.tsx text eol=lf
*.js text eol=lf
*.css text eol=lf
*.json text eol=lf
*.md text eol=lf

# Binary files
*.png binary
*.jpg binary
*.jpeg binary
*.gif binary
*.ico binary
*.woff binary
*.woff2 binary
*.eot binary
*.ttf binary
*.otf binary
*.zip binary
*.gz binary

# Linguist overrides
governance/** linguist-documentation
*.lock linguist-generated
```

## 4. Branching Strategy

```
main                         # Production code
  └── release/v1.0.0         # Phase 1 release
        ├── feature/EXIM-100 # Feature branch
        ├── feature/EXIM-101
        └── feature/EXIM-102
```

### Branch Rules
- `main`: Protected. Requires PR, 2 approvals, CI pass.
- `release/v*`: Created from `main`. Feature branches merge here.
- `feature/*`: Created from release. Short-lived.
- `bugfix/*`: Created from release. Fix non-critical bugs.
- `hotfix/*`: Created from `main`. Emergency fixes only.

## 5. Commit Convention (Conventional Commits)

```
<type>(<scope>): <description>

[body]

[footer]
```

### Types
```
feat:     New feature
fix:      Bug fix
docs:     Documentation only
style:    Formatting, missing semicolons, etc. (no code change)
refactor: Code change that neither fixes a bug nor adds a feature
perf:     Performance improvement
test:     Adding or updating tests
chore:    Maintenance tasks, dependencies
security: Security fix or hardening
ci:       CI/CD changes
build:    Build system changes
revert:   Reverting a previous commit
```

### Scope Convention
```
feat(logistics): add container tracking
fix(inspection): correct AQL sample size calculation
docs(api): document shipment endpoint
security(auth): implement JWT refresh token rotation
chore(deps): update WordPress to 6.5.2
```

## 6. Pull Request Workflow

### Before Creating PR
```bash
# 1. Ensure branch is up to date
git fetch origin
git rebase origin/release/v1.0.0

# 2. Run all checks locally
composer lint && composer test
npm run lint && npm test

# 3. Self-review changes
git diff origin/release/v1.0.0

# 4. Write meaningful PR description using template
```

### PR Template (see RL-004 Review Process)

### Merge Strategy
```
feature → release: Squash & merge (clean history)
release → main:    Rebase & merge (linear history)
hotfix → main:     Squash & merge
hotfix → release:  Cherry-pick
```

## 7. Tagging

```
v{MAJOR}.{MINOR}.{PATCH}

v1.0.0    # Initial Phase 1 release
v1.0.1    # Hotfix
v1.1.0    # Feature release
v2.0.0    # Phase 2 (breaking from Phase 1 architecture)
```

### Tag Annotation
```bash
git tag -a v1.0.0 -m "Phase 1: Corporate Website Launch

- Corporate website with 10 service pages
- EN + TR multilingual
- Blog and case study sections
- SEO optimization
- Performance budget met"
```

## 8. Git Hooks (Pre-Commit)

```bash
#!/bin/bash
# .git/hooks/pre-commit (or use Husky for JS projects)

# PHP lint
git diff --cached --name-only --diff-filter=ACM | grep '\.php$' | while read file; do
  php -l "$file" || exit 1
done

# PHP CodeSniffer
vendor/bin/phpcs --standard=WordPress-Extra $(git diff --cached --name-only --diff-filter=ACM | grep '\.php$') || exit 1

# JavaScript/TypeScript lint
npx eslint $(git diff --cached --name-only --diff-filter=ACM | grep -E '\.(ts|tsx|js)$') || exit 1

# Secret detection
detect-secrets-hook --baseline .secrets.baseline $(git diff --cached --name-only) || exit 1
```

## 9. Large File Policy

| File Type | Max Size | Action |
|-----------|----------|--------|
| Source code | 1MB | Commit normally |
| Images | 1MB | Use Git LFS |
| Videos | 10MB | Use Git LFS |
| Fonts | 500KB | Commit normally |
| Database dumps | — | NEVER commit |
| Archives (.zip) | — | NEVER commit |
| node_modules | — | NEVER commit (.gitignore) |
| vendor | — | NEVER commit (.gitignore) |

### Git LFS Setup
```bash
git lfs track "*.jpg" "*.jpeg" "*.png" "*.gif" "*.mp4" "*.mov" "*.pdf"
git add .gitattributes
```
