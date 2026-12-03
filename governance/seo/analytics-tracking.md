# SEO-008 — Analytics & Tracking

> **Version:** 1.0.0

---

## 1. Analytics Stack

| Tool | Purpose | Phase |
|------|---------|-------|
| **Google Analytics 4** | Primary analytics | Phase 1 |
| **Google Search Console** | Search performance, indexing | Phase 1 |
| **Google Tag Manager** | Tag management | Phase 1 |
| **Microsoft Clarity** | Heatmaps, session recordings | Phase 1 |
| **Looker Studio** | SEO dashboards | Phase 1 |
| **Ahrefs / Semrush** | Keyword tracking, competitor analysis | Phase 1 |

## 2. GA4 Implementation

### 2.1 Consent-Aware Loading
```php
// Load GA4 only after cookie consent
function eximera_ga4_script(): void {
    ?>
    <script>
    window.dataLayer = window.dataLayer || [];
    function gtag(){dataLayer.push(arguments);}
    gtag('consent', 'default', {
        'analytics_storage': 'denied',
        'ad_storage': 'denied',
        'ad_user_data': 'denied',
        'ad_personalization': 'denied'
    });
    gtag('js', new Date());
    gtag('config', 'G-XXXXXXXXXX', {
        'anonymize_ip': true,
        'send_page_view': true
    });
    </script>
    <?php
}
```

### 2.2 Custom Dimensions

| Dimension | Scope | Value |
|-----------|-------|-------|
| `page_language` | Event | `en`, `tr`, `zh`, etc. |
| `page_type` | Event | `home`, `service`, `blog`, `case_study`, `contact` |
| `service_category` | Event | `procurement`, `quality`, `logistics`, etc. |
| `user_type` | User | `visitor`, `customer`, `supplier` |
| `login_status` | User | `logged_in`, `logged_out` |

### 2.3 Key Events (Conversions)

| Event | Category | Trigger |
|-------|----------|---------|
| `contact_form_submit` | Lead gen | Contact form submission |
| `newsletter_signup` | Lead gen | Newsletter form submission |
| `service_cta_click` | Engagement | CTA button click |
| `case_study_download` | Lead gen | PDF download (Phase 2) |
| `quote_request` | Lead gen | Quote form submission (Phase 2) |
| `chat_start` | Engagement | Chatbot interaction |
| `search_query` | Engagement | Site search usage |

## 3. Google Tag Manager

### 3.1 Container Structure
```
GTM Container
├── GA4 Configuration Tag (All Pages)
├── GA4 Event Tags
│   ├── Form Submission
│   ├── CTA Click
│   ├── Scroll Depth (25%, 50%, 75%, 100%)
│   └── File Download
├── Microsoft Clarity Tag
├── LinkedIn Insight Tag
└── Custom HTML: Cookie Consent Integration
```

### 3.2 Data Layer Events
```javascript
// Contact form submission
dataLayer.push({
    'event': 'contact_form_submit',
    'form_type': 'contact',
    'page_language': 'en',
    'service_interest': 'quality-inspection'
});

// CTA click
dataLayer.push({
    'event': 'cta_click',
    'cta_text': 'Request Quote',
    'cta_location': 'service_page_bottom',
    'service': 'logistics-management'
});
```

## 4. SEO Dashboard (Looker Studio)

### Key Metrics
| Metric | Source | Target |
|--------|--------|--------|
| Organic sessions | GA4 | ↑ 20% MoM |
| Organic CTR | GSC | >4% |
| Average position | GSC | Top 10 for target KW |
| Bounce rate (organic) | GA4 | <50% |
| Pages/session (organic) | GA4 | >2.5 |
| Goal conversion rate (organic) | GA4 | >3% |
| Pages indexed | GSC | 100% |
| Core Web Vitals | GSC | All "Good" |

### Weekly Report
- Top 10 landing pages (organic)
- Top 10 growing keywords
- Top 10 declining keywords
- New backlinks
- Technical issues (GSC Coverage report)
- Crawl errors

### Monthly Report
- Full KPI review
- Competitor ranking comparison
- Content performance review
- Backlink profile changes
- Recommendations for next month

## 5. UTM Convention

```
Campaign:   utm_campaign=supply_chain_guide_2026
Source:     utm_source=linkedin
Medium:     utm_medium=social
Content:    utm_content=cta_button_v1
Term:       utm_term=supply+chain+management (paid only)
```

### Rules
- Lowercase only
- Underscores for word separation
- Consistent naming across team
- Document all UTM parameters
- Never use UTM on internal links

## 6. Cookie Consent

- Cookie consent banner (GDPR/CCPA compliant)
- No analytics scripts before consent
- Consent log maintained (GDPR requirement)
- Consent renewal every 12 months
- Granular opt-in (analytics, marketing, functional)

## 7. Privacy Compliance

- IP anonymization enabled
- Data retention: 26 months (GA4 default)
- No personally identifiable information (PII) in GA4
- Data Processing Agreement with Google
- Privacy policy updated with analytics disclosure
- Opt-out mechanism documented
