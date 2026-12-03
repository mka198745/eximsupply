# SEO-002 — On-Page SEO

> **Version:** 1.0.0

---

## 1. Title Tag Template

```
{Page Title} | EXIMERA TRADE

Homepage:  EXIMERA TRADE — Global Supply Chain Management
Service:   Procurement Management | EXIMERA TRADE
Blog:      Supply Chain Trends 2026 | EXIMERA TRADE
Contact:   Contact Us | EXIMERA TRADE

Character limit: 50–60 characters
Primary keyword at the beginning
Brand name at the end (after separator)
```

### WordPress Implementation (Yoast SEO)
```php
// Custom title template
add_filter( 'wpseo_title', function( string $title ): string {
    if ( is_front_page() ) {
        return 'EXIMERA TRADE — Global Supply Chain Management';
    }
    return $title;
} );
```

## 2. Meta Description Template

```
Service pages:  "EXIMERA TRADE provides [service description in 150-160 chars]. 
                [Key benefit]. [Call to action]."

Blog posts:     "[Compelling summary of post in 150-160 chars]. 
                Read more about [topic] on EXIMERA TRADE."

Homepage:       "EXIMERA TRADE is your global supply chain partner. 
                Procurement, quality inspection, logistics, customs, 
                and warehousing — all managed end-to-end. 
                Explore our services."

Character limit: 150–160 characters
Include primary keyword naturally
Include call to action where appropriate
Every page MUST have a unique meta description
```

## 3. Heading Structure

```html
<!-- Every page has exactly ONE h1 -->
<h1>{Primary Keyword in Page Title}</h1>

<!-- h2: Major sections (include secondary keywords) -->
<h2>Our Procurement Process</h2>
<h2>Benefits of Quality Inspection</h2>

<!-- h3: Sub-sections -->
<h3>Pre-Production Inspection</h3>
<h3>During Production Inspection</h3>

<!-- h4: Lowest heading level -->
<h4>Inspection Checklist</h4>
```

### Heading Rules
- One `<h1>` per page — matches the page title
- No skipping levels (h1 → h3 without h2 is invalid)
- Include keywords naturally in h2/h3
- Don't over-optimize — write for humans first

## 4. Content Optimization

### 4.1 Keyword Placement
1. **Title tag** — Primary keyword (start)
2. **H1** — Primary keyword (natural variation)
3. **First 100 words** — Primary keyword
4. **H2 headings** — Secondary keywords
5. **Image alt text** — Descriptive + keyword where relevant
6. **URL slug** — Primary keyword
7. **Meta description** — Primary keyword (natural)

### 4.2 Content Length Guidelines
| Page Type | Minimum Word Count |
|-----------|-------------------|
| Homepage | 300+ |
| Service page | 800+ |
| Blog post | 1,000+ |
| Case study | 1,500+ |
| About page | 500+ |
| Contact page | 200+ |

### 4.3 Content Quality
- Unique content on every page (no duplication)
- Original research, data, insights preferred
- Readability: 8th–10th grade level (clear but professional)
- Short paragraphs (2-3 sentences)
- Bullet points and numbered lists for scanability
- Internal links to relevant pages (2-5 per page)
- External links to authoritative sources (1-3 per blog post)

## 5. Image SEO

```html
<!-- Descriptive filename -->
<!-- ✅ procurement-process-flow.jpg -->
<!-- ❌ IMG_1234.jpg -->

<!-- Alt text: descriptive, include keyword if natural -->
<img src="container-loading-inspection.jpg"
     alt="EXIMERA quality inspector conducting container loading supervision at Shanghai port"
     loading="lazy"
     width="800"
     height="600" />

<!-- Image sitemap (auto by Yoast) -->
<!-- WebP/AVIF format with JPEG fallback -->
<!-- Compress to <100KB for full-width, <50KB for inline -->
```

## 6. URL Slug Best Practices

```
✅ /services/procurement-management/
✅ /insights/supply-chain-trends-2026/
✅ /case-studies/automotive-parts-quality-inspection/

❌ /services/procurement-management-services-and-solutions/
❌ /insights/2026/01/20/supply-chain-trends/   (date in URL)
❌ /?p=123                                     (no plain IDs)
❌ /case-studies/123/automotive/               (no ID prefixes)
```

## 7. Internal Linking Strategy

### 7.1 Link Types
- **Contextual links**: Within body content (most powerful)
- **Related content**: End of blog posts
- **Breadcrumbs**: Navigation path
- **Service cross-links**: Between related services
- **Footer links**: Key pages (less powerful but still useful)

### 7.2 Anchor Text Rules
- Descriptive and natural
- Vary anchor text (don't use exact same text for every link)
- Include keywords where relevant
- Never use "click here" or "read more" as primary anchor text

## 8. Content Freshness

- Blog posts: update annually with "Last updated [date]"
- Service pages: review quarterly
- Case studies: publish 2+ per quarter
- Homepage: review monthly for relevance
- "Last updated" visible on blog posts
