# SEO-001 — Technical SEO

> **Version:** 1.0.0

---

## 1. URL Structure

### 1.1 URL Pattern
```
https://eximeratrade.com/{language}/{page-path}/
https://eximeratrade.com/en/services/procurement-management/
https://eximeratrade.com/tr/hizmetler/tedarik-yonetimi/
```

### 1.2 URL Rules
- Lowercase only
- Hyphens for word separation (never underscores)
- No trailing slash inconsistency (always include)
- Max 3-4 levels deep
- No special characters, no URL parameters for content pages
- 301 redirect for any URL changes
- Custom 404 page with search + popular links

### 1.3 WordPress Permalink Structure
```
/%postname%/
```

## 2. XML Sitemaps

### 2.1 Sitemap Structure
```
/sitemap_index.xml           → Sitemap index
/post-sitemap.xml            → Blog posts
/page-sitemap.xml            → Pages
/service-sitemap.xml         → Service CPT
/case-study-sitemap.xml      → Case study CPT
/category-sitemap.xml        → Categories
/post_tag-sitemap.xml        → Tags (noindex tags)
```

### 2.2 Sitemap Configuration
```php
// Exclude from sitemap
function eximera_sitemap_exclude_posts( array $excluded, string $post_type ): array {
    // Exclude thank-you pages, legal drafts, etc.
    $excluded[] = get_page_by_path( 'thank-you' )->ID;
    return $excluded;
}
add_filter( 'wpseo_exclude_from_sitemap_by_post_ids', 'eximera_sitemap_exclude_posts', 10, 2 );
```

### 2.3 Sitemap Submission
- Submit to Google Search Console for each language variant
- Submit to Bing Webmaster Tools
- Include sitemap URL in `robots.txt`

## 3. Robots.txt

```txt
User-agent: *
Allow: /
Disallow: /wp-admin/
Disallow: /wp-login.php
Disallow: /wp-json/
Disallow: /*?*
Disallow: /cart/
Disallow: /checkout/
Disallow: /my-account/

Sitemap: https://eximeratrade.com/sitemap_index.xml

# Crawl-delay (optional — only if server strain)
# Crawl-delay: 2
```

## 4. Canonical Tags

```html
<!-- Self-referencing canonical on every page -->
<link rel="canonical" href="https://eximeratrade.com/en/services/procurement/" />

<!-- Paginated pages point to page 1 or use rel="prev/next" -->
<link rel="canonical" href="https://eximeratrade.com/en/insights/" />
<link rel="prev" href="https://eximeratrade.com/en/insights/page/2/" />
```

## 5. Meta Robots

```html
<!-- Default (index, follow) — no tag needed -->

<!-- Noindex: thank-you pages, admin pages, internal search results -->
<meta name="robots" content="noindex, follow">

<!-- Archives: index the first page, noindex subsequent pages (Phase 1) -->
<!-- Handled by Yoast SEO -->
```

## 6. Crawling Optimization

### 6.1 Internal Linking
- Every page reachable within 3 clicks from homepage
- HTML sitemap on footer for key pages
- Breadcrumbs on all inner pages (with Schema markup)
- Related content sections on blog posts and service pages

### 6.2 Crawl Budget Management
- Block crawling of: `wp-admin`, `wp-json`, `wp-content/plugins`, `wp-includes`
- Block crawling of URL parameters: `?s=`, `?replytocom=`, `?utm_*`
- Optimize site speed (see SEO-004)
- Fix all 404 errors and redirect chains

### 6.3 Redirect Strategy
```php
// 301 for permanent URL changes
wp_redirect( 'https://eximeratrade.com/en/new-url/', 301 );
exit;

// 302 for temporary
// Never chain redirects (A → B → C is bad)
// Use regex redirects for pattern changes
```

## 7. HTTPS & Security

- [x] Full HTTPS — no mixed content
- [x] HSTS header with 1-year max-age
- [x] Redirect all HTTP → HTTPS (301)
- [x] SSL certificate auto-renewal (Let's Encrypt or Cloudflare)
- [x] All canonical URLs use `https://`

## 8. Structured Data Audit

Every page type must have appropriate Schema:
- Homepage: `Organization`
- Service pages: `Service`
- Blog posts: `Article` / `BlogPosting`
- Case studies: `Article`
- Contact: `ContactPage` + `Organization` (local business)
- About: `AboutPage`
- FAQ sections: `FAQPage`

See [SEO-003 — Schema Markup](schema-markup.md) for full details.

## 9. Technical SEO Checklist (Per Launch)

- [ ] XML sitemap generated and submitted
- [ ] robots.txt correct and not blocking important resources
- [ ] HTTPS enforced, no mixed content
- [ ] Canonicals correct on all pages
- [ ] No duplicate content (check via Screaming Frog)
- [ ] No broken links (internal 404s)
- [ ] No redirect chains
- [ ] Mobile-friendly (Google Mobile-Friendly Test)
- [ ] Page speed within Core Web Vitals "Good" threshold
- [ ] Structured data validates (Google Rich Results Test)
- [ ] Google Search Console connected
- [ ] Bing Webmaster Tools connected
