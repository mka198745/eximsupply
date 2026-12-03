# SEO-003 — Schema Markup (Structured Data)

> **Version:** 1.0.0

---

## 1. Schema Strategy

Implement JSON-LD structured data for all page types to enable rich results in Google (sitelinks, breadcrumbs, FAQ accordions, review stars, etc.).

## 2. Schema by Page Type

### 2.1 Homepage — `Organization`
```json
{
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": "https://eximeratrade.com/#organization",
  "name": "EXIMERA TRADE",
  "url": "https://eximeratrade.com",
  "logo": {
    "@type": "ImageObject",
    "url": "https://eximeratrade.com/images/logo.png",
    "width": 600,
    "height": 60
  },
  "description": "Global Supply Chain Management Company",
  "foundingDate": "2026",
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+1-555-000-0000",
    "contactType": "sales",
    "availableLanguage": ["English", "Turkish"]
  },
  "sameAs": [
    "https://linkedin.com/company/eximeratrade",
    "https://twitter.com/eximeratrade",
    "https://youtube.com/@eximeratrade"
  ]
}
```

### 2.2 Service Pages — `Service`
```json
{
  "@context": "https://schema.org",
  "@type": "Service",
  "name": "Quality Inspection",
  "provider": {
    "@id": "https://eximeratrade.com/#organization"
  },
  "description": "AQL-based quality inspection services including pre-production, during production, and pre-shipment inspections.",
  "serviceType": "Quality Control",
  "areaServed": {
    "@type": "Continent",
    "name": "Asia, Europe, Americas, Middle East"
  },
  "hasOfferCatalog": {
    "@type": "OfferCatalog",
    "name": "Inspection Services",
    "itemListElement": [
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "Pre-Production Inspection (PPI)"
        }
      },
      {
        "@type": "Offer",
        "itemOffered": {
          "@type": "Service",
          "name": "During Production Inspection (DUPRO)"
        }
      }
    ]
  }
}
```

### 2.3 Blog Posts — `Article` / `BlogPosting`
```json
{
  "@context": "https://schema.org",
  "@type": "BlogPosting",
  "headline": "Supply Chain Trends 2026: What to Expect",
  "description": "Key trends shaping global supply chains in 2026...",
  "author": {
    "@type": "Person",
    "name": "Author Name",
    "url": "https://eximeratrade.com/en/author/name/"
  },
  "datePublished": "2026-01-15T08:00:00+00:00",
  "dateModified": "2026-01-15T08:00:00+00:00",
  "image": "https://eximeratrade.com/images/supply-chain-trends-2026.jpg",
  "publisher": {
    "@id": "https://eximeratrade.com/#organization"
  },
  "mainEntityOfPage": {
    "@type": "WebPage",
    "@id": "https://eximeratrade.com/en/insights/supply-chain-trends-2026/"
  }
}
```

### 2.4 Case Studies — `Article`
(Same as BlogPosting but with additional `about` property linking to Service)

### 2.5 Contact Page — `ContactPage` + `Organization`
```json
{
  "@context": "https://schema.org",
  "@type": "ContactPage",
  "name": "Contact EXIMERA TRADE",
  "description": "Get in touch with our global supply chain experts.",
  "mainEntity": {
    "@id": "https://eximeratrade.com/#organization"
  }
}
```

### 2.6 FAQ Sections — `FAQPage`
```json
{
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": [
    {
      "@type": "Question",
      "name": "What is AQL in quality inspection?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "AQL (Acceptable Quality Limit) is a statistical sampling method..."
      }
    }
  ]
}
```

### 2.7 Breadcrumbs — `BreadcrumbList`
```json
{
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": [
    {
      "@type": "ListItem",
      "position": 1,
      "name": "Home",
      "item": "https://eximeratrade.com/"
    },
    {
      "@type": "ListItem",
      "position": 2,
      "name": "Services",
      "item": "https://eximeratrade.com/en/services/"
    },
    {
      "@type": "ListItem",
      "position": 3,
      "name": "Quality Inspection"
    }
  ]
}
```

## 3. WordPress Implementation

### 3.1 Base Schema (from Yoast SEO)
Yoast handles: Organization, WebSite, WebPage, Article, BreadcrumbList, SearchAction.

### 3.2 Custom Schema (eximera-seo plugin)
```php
function eximera_add_service_schema(): void {
    if ( ! is_singular( 'service' ) ) {
        return;
    }
    
    $service = [
        '@context'  => 'https://schema.org',
        '@type'     => 'Service',
        'name'      => get_the_title(),
        'provider'  => [ '@id' => home_url( '/#organization' ) ],
        'description' => get_the_excerpt(),
        'serviceType' => get_field( 'service_type' ) ?: 'Supply Chain Service',
    ];
    
    printf(
        '<script type="application/ld+json">%s</script>',
        wp_json_encode( $service, JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE )
    );
}
add_action( 'wp_head', 'eximera_add_service_schema', 5 );
```

## 4. Testing & Validation

- [ ] Validate all pages with [Google Rich Results Test](https://search.google.com/test/rich-results)
- [ ] Validate with [Schema.org Validator](https://validator.schema.org/)
- [ ] Check Google Search Console "Enhancements" reports
- [ ] No errors, warnings only where unavoidable

## 5. Future Schema (Phase 2+)

| Schema Type | Phase | Purpose |
|-------------|-------|---------|
| `Product` | Phase 2 | Service packages |
| `Review` | Phase 2 | Customer testimonials with stars |
| `Course` | Phase 3 | Supplier training/onboarding |
| `Event` | Phase 3 | Webinars and trade events |
| `HowTo` | Phase 3 | Process guides |
| `VideoObject` | Phase 3 | Video content |
