# SK-001 — WordPress Enterprise Architecture

> **Tier:** L3 — Lead Architect  
> **Criticality:** Mission-Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

The ability to architect WordPress at enterprise scale — multi-site, multi-region, headless-capable, with custom object caching, CDN integration, and database clustering strategies.

## 2. Required Competencies

### 2.1 Core WordPress Architecture
- Deep understanding of WordPress Core bootstrap sequence (`wp-load.php`, `wp-settings.php`)
- Hook system mastery: actions, filters, priority ordering, removal patterns
- WP_Query internals: meta queries, tax queries, date queries, advanced `posts_*` filters
- REST API architecture: custom endpoints, authentication, rate limiting, schema definition
- Cron system: WP-Cron vs system cron migration strategies

### 2.2 Enterprise Patterns
- Multi-site network topology: subdomain vs subdirectory vs domain mapping
- Headless WordPress: WPGraphQL / REST API as backend, React/Next.js as frontend
- Object cache: Redis/Memcached with persistent cache plugins
- Page caching: Varnish, Nginx FastCGI cache, CDN edge caching
- Database: HyperDB, LudicrousDB for read/write splitting
- Elasticsearch integration for search (ElasticPress)

### 2.3 Infrastructure
- Containerization: Docker, Kubernetes-ready wp-config
- CI/CD pipelines for WordPress: GitHub Actions, GitLab CI
- Environment management: local (LocalWP/Docker) → staging → production
- Secrets management: no secrets in wp-config.php, use vault/env vars
- PHP-FPM tuning per environment

## 3. Tooling

| Tool | Purpose |
|------|---------|
| WP-CLI | Automation, scaffolding, database operations |
| Composer | Dependency management (Bedrock-style) |
| PHP_CodeSniffer | WordPress Coding Standards enforcement |
| PHPStan/Psalm | Static analysis at level 8+ |
| Xdebug | Profiling and debugging |
| Query Monitor | Runtime query analysis |

## 4. Acceptance Criteria

- [ ] Can design a WordPress multi-site architecture for 10+ subsites
- [ ] Can implement headless WordPress with WPGraphQL
- [ ] Can configure Redis object cache with invalidation strategy
- [ ] Can design database read/write split topology
- [ ] Can architect a CI/CD pipeline with zero-downtime deployment
- [ ] Defense of architecture decisions before peer review panel

## 5. References

- WordPress Core Handbook
- 10up Engineering Best Practices
- WordPress VIP Documentation
- Roots/Bedrock Documentation
