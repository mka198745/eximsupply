# SEO-005 — Local SEO

> **Version:** 1.0.0

---

## 1. Local SEO Strategy

EXIMERA NEXUS operates globally but must capture local intent in key operational hubs.

## 2. Google Business Profile

### Primary Locations
| Office | Address | GBP Optimization |
|--------|---------|-----------------|
| Istanbul HQ | TBD | Claimed, verified, 100% complete |
| Shanghai | TBD | Claimed, verified, 100% complete |
| Rotterdam | TBD | Claimed, verified, 100% complete |
| Dubai | TBD | Claimed, verified, 100% complete |

### GBP Optimization Checklist
- [ ] Business name consistent (EXIMERA TRADE)
- [ ] Category: "Supply Chain Management Service" + "Logistics Service"
- [ ] Complete address, phone, website
- [ ] Hours of operation
- [ ] High-quality photos (exterior, interior, team)
- [ ] Services listed
- [ ] Weekly Google Posts
- [ ] Review response strategy (respond within 48h)
- [ ] Q&A seeded and monitored

## 3. Local Landing Pages

### URL Structure
```
/eximeratrade.com/en/locations/istanbul/
/eximeratrade.com/en/locations/shanghai/
/eximeratrade.com/en/locations/rotterdam/
/eximeratrade.com/en/locations/dubai/
```

### Per-Location Page Content
- H1: `Supply Chain Services in {City}`
- Office address + embedded Google Map
- Phone, email, contact form
- Team photos
- Local case studies
- Services available from this location
- Local business schema markup

## 4. Local Business Schema

```json
{
  "@context": "https://schema.org",
  "@type": "LocalBusiness",
  "@id": "https://eximeratrade.com/en/locations/istanbul/#location",
  "name": "EXIMERA TRADE — Istanbul Office",
  "parentOrganization": {
    "@id": "https://eximeratrade.com/#organization"
  },
  "address": {
    "@type": "PostalAddress",
    "streetAddress": "...",
    "addressLocality": "Istanbul",
    "addressCountry": "TR"
  },
  "geo": {
    "@type": "GeoCoordinates",
    "latitude": 41.0082,
    "longitude": 28.9784
  },
  "telephone": "+90-...",
  "openingHoursSpecification": {
    "@type": "OpeningHoursSpecification",
    "dayOfWeek": ["Monday","Tuesday","Wednesday","Thursday","Friday"],
    "opens": "09:00",
    "closes": "18:00"
  }
}
```

## 5. NAP Consistency

**Name, Address, Phone** must be identical across:
- Website
- Google Business Profile
- Bing Places
- LinkedIn company page
- Industry directories
- Chamber of Commerce listings

## 6. Local Citations

| Directory | Priority |
|-----------|----------|
| Google Business Profile | Critical |
| Bing Places | High |
| LinkedIn | High |
| ThomasNet | High (supply chain) |
| Alibaba (supplier directory) | Medium |
| Industry associations | Medium |
| Local chambers | Medium |

## 7. Review Strategy

- Google reviews on GBP
- Case study testimonials on website (with JSON-LD `Review` schema)
- Industry platform reviews
- LinkedIn recommendations
- **Never** fake reviews — compliance risk
