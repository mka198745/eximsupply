# SK-005 — Performance Optimization

> **Tier:** L2 — Senior  
> **Criticality:** Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

Enterprise WordPress performance optimization across the full stack: server, database, application, frontend, and edge.

## 2. Performance Targets

| Metric | Target | Tool |
|--------|--------|------|
| Lighthouse Performance | ≥95 | Chrome DevTools |
| LCP (Largest Contentful Paint) | <1.5s | Web Vitals |
| FID (First Input Delay) | <50ms | Web Vitals |
| CLS (Cumulative Layout Shift) | <0.05 | Web Vitals |
| TTFB (Time to First Byte) | <300ms | WebPageTest |
| Page Weight (total) | <500KB | DevTools Network |
| HTTP Requests | <30 | DevTools Network |

## 3. Optimization Layers

### 3.1 Server Layer
- PHP 8.2+ with OPcache (≥128MB)
- PHP-FPM: static pool with adequate `pm.max_children`
- Nginx: gzip/brotli, `expires` headers, keep-alive tuning
- MySQL/MariaDB: query cache tuning, InnoDB buffer pool ≥70% RAM

### 3.2 Application Layer
- Object cache: Redis with `WP_REDIS_SELECTIVE_FLUSH`
- Page cache: Nginx FastCGI cache or Varnish
- Fragment caching for expensive partials
- Transients API for computed data
- `wp_options` autoload audit (<1MB total)
- Query optimization: avoid `post__not_in`, limit meta queries per page

### 3.3 Frontend Layer
- Critical CSS in `<head>`, full CSS deferred
- JavaScript: code splitting, dynamic imports
- Images: WebP/AVIF, responsive `srcset`, intrinsic `width`/`height`
- Fonts: `font-display: swap`, `preload` key fonts, subset to latin
- Third-party scripts: async, facades for embeds, resource hints

### 3.4 Edge / CDN
- CDN for static assets (Cloudflare/KeyCDN/Bunny)
- Edge caching for full pages
- Image transformation at edge (Cloudflare Images/imgix)
- DDoS protection layer

## 4. Monitoring

| Tool | Use |
|------|-----|
| Query Monitor | Dev/staging query analysis |
| New Relic / Datadog | APM in production |
| WebPageTest | Scheduled synthetic tests |
| Lighthouse CI | Per-commit performance budget |

## 5. Performance Budget

| Resource | Budget |
|----------|--------|
| Total JS | <150KB (minified + brotli) |
| Total CSS | <50KB |
| Images | <300KB total |
| Fonts | <50KB |
| Third-party JS | <30KB |

## 6. Acceptance Criteria

- [ ] All Core Web Vitals pass "Good" threshold
- [ ] Performance budget enforced in CI
- [ ] Redis cache hit rate >95%
- [ ] Zero render-blocking resources
