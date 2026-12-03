# ML-005 — Content Translation Workflow

> **Version:** 1.0.0

---

## 1. Content Translation Flow

```
┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐    ┌──────────┐
│  English  │───▶│  Send to  │───▶│  Translate │───▶│  Review   │───▶│  Publish  │
│  Content  │    │  WPML TM  │    │           │    │           │    │           │
│  Published │    │           │    │           │    │           │    │           │
└──────────┘    └──────────┘    └──────────┘    └──────────┘    └──────────┘
                     │                │               │               │
                     ▼                ▼               ▼               ▼
               Translation      Professional     In-Country       SEO Review
               Memory            Translator      Reviewer          (hreflang)
```

## 2. Roles & Responsibilities

| Role | Responsibility |
|------|---------------|
| **Content Author** | Creates English source content |
| **Translation Manager** | Assigns jobs in WPML Translation Management |
| **Translator** | Professional human translation |
| **In-Country Reviewer** | Reviews for cultural appropriateness, domain accuracy |
| **SEO Reviewer** | Validates meta, hreflang, local keywords |
| **Publisher** | Publishes translated content |

## 3. WPML Translation Management Workflow

### Phase 1 (Manual — small volume)
```
1. Author publishes English page
2. Editor duplicates page to Turkish via WPML
3. Editor manually translates or assigns to translator
4. Translator completes translation
5. Editor reviews and publishes
```

### Phase 2+ (Professional — higher volume)
```
1. Author publishes English content
2. WPML Translation Management sends to translation service
3. Professional translator completes in WPML editor
4. In-country reviewer approves
5. Content auto-publishes (or manual publish)
```

## 4. Translation Priority Matrix

| Content Type | Priority | Languages | Method |
|-------------|----------|-----------|--------|
| Homepage | P0 — Immediate | All active | Professional |
| Service pages | P0 — Immediate | All active | Professional |
| Contact page | P0 — Immediate | All active | Professional |
| Blog (high traffic) | P1 — 1 week | EN+TR first, others follow | Professional |
| Blog (standard) | P2 — 2 weeks | EN+TR | Professional / MT+Review |
| Case studies | P1 — 1 week | EN+TR | Professional |
| Legal pages | P0 — Immediate | All active | Professional (certified) |
| Navigation/Menus | P0 — Immediate | All active | WPML Menu Sync + Professional |
| Widgets | P1 — 1 week | All active | Professional |
| SEO meta | P0 — Immediate | All active | Professional (SEO-aware) |

## 5. Translation Quality Checklist

Before publishing translated content, verify:

- [ ] All strings translated (no English fallback visible)
- [ ] Placeholders preserved (%1$s, %2$d, etc.)
- [ ] Links point to correct language version
- [ ] Images have localized alt text
- [ ] Meta title and description localized (not copied)
- [ ] URL slug localized
- [ ] Schema markup localized
- [ ] Forms submit to correct language email template
- [ ] No layout breakage (especially RTL)
- [ ] Cultural appropriateness verified (images, examples, references)
- [ ] Date/currency/number formats localized

## 6. Supply Chain Glossary (EN → TR Sample)

| English | Turkish | Domain |
|---------|---------|--------|
| Supply Chain | Tedarik Zinciri | General |
| Procurement | Tedarik | Procurement |
| Supplier | Tedarikçi | Procurement |
| Quality Inspection | Kalite Denetimi | Quality |
| Factory Audit | Fabrika Denetimi | Quality |
| Loading Supervision | Yükleme Gözetimi | Logistics |
| Cargo Insurance | Nakliyat Sigortası | Insurance |
| Customs Clearance | Gümrükleme | Customs |
| Warehouse | Depo | Warehouse |
| Bill of Lading | Konşimento | Logistics |
| Incoterms | Teslim Şekilleri | Trade |
| Letter of Credit | Akreditif | Finance |

**Glossary maintained in WPML String Translation → Glossary section.**

## 7. Machine Translation Policy

| Use Case | MT Allowed? | Requirements |
|----------|------------|--------------|
| Blog comments | Yes | No review needed |
| Internal notes | Yes | No review needed |
| Blog posts | Yes | Human review mandatory |
| Service pages | **No** | Professional only |
| Legal content | **No** | Certified translation only |
| Marketing emails | Yes | Human review mandatory |
| Chatbot responses | Yes | Curated response library |

## 8. Translation Budget (Phase 1)

| Language | Content Volume | Words (est.) | Rate/word | Total |
|----------|---------------|-------------|-----------|-------|
| EN → TR | ~30 pages + 10 blog | ~25,000 | $0.12 | $3,000 |
| **Phase 1 Total** | | | | **$3,000** |
