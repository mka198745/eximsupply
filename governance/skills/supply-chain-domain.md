# SK-002 — Supply Chain Domain Expertise

> **Tier:** L3 — Lead Architect  
> **Criticality:** Mission-Critical  
> **Version:** 1.0.0

---

## 1. Skill Definition

Deep understanding of global supply chain management business processes, terminology, regulatory frameworks, and digital transformation patterns. This domain knowledge directly informs database schema design, API contract design, and UX flows.

## 2. Domain Knowledge Areas

### 2.1 Procurement Management
- RFQ/RFP/RFI lifecycle
- Supplier discovery and onboarding
- Contract management
- Purchase order (PO) creation, approval workflows, amendment tracking
- Incoterms integration (EXW, FOB, CIF, DDP)

### 2.2 Supplier Verification & Factory Audit
- Supplier qualification criteria (ISO, SA8000, industry-specific)
- Audit checklist frameworks
- Corrective Action Reports (CAR)
- Factory profile management
- Compliance document repository

### 2.3 Quality Inspection
- AQL (Acceptable Quality Limit) sampling standards
- Inspection types: Pre-Production (PPI), During Production (DPI/DUPRO), Pre-Shipment (PSI), Container Loading (CLS)
- Defect classification: Critical, Major, Minor
- Test protocol management per product category

### 2.4 Loading Supervision
- Container loading verification
- Seal management
- Loading photo documentation
- Cargo tally vs packing list reconciliation

### 2.5 Cargo Insurance
- Marine cargo insurance types (All Risks, FPA, WA)
- Claims management workflow
- Insurance certificate generation
- Premium calculation by cargo value and route

### 2.6 Logistics Management
- Multi-modal transport: Sea, Air, Rail, Road
- Freight forwarder management
- Bill of Lading (B/L), Air Waybill (AWB) processing
- Shipment tracking and milestones
- Drayage and last-mile delivery

### 2.7 Customs Operations
- HS Code classification
- Customs declaration workflows
- Duty and tax calculation
- Trade compliance: denied party screening, embargo checks
- Free Trade Agreement (FTA) certificate management

### 2.8 Warehouse Management
- WMS integration patterns
- Inventory tracking: batch, lot, serial number
- Put-away, picking, packing workflows
- Cycle count and physical inventory

### 2.9 End-to-End Supply Chain
- Order-to-cash lifecycle
- Procure-to-pay lifecycle
- Supply chain visibility dashboard
- KPI tracking: OTIF, lead time variance, cost per unit

## 3. Regulatory Knowledge

| Regulation | Scope |
|------------|-------|
| Incoterms 2020 | Global trade terms |
| UCP 600 | Letters of credit |
| ISF (10+2) | US import security filing |
| ICS2 | EU import control system |
| GDPR | EU data protection |
| CTPAT | US supply chain security |

## 4. Business Glossary

Must know 200+ supply chain terms across procurement, logistics, quality, and compliance domains.

## 5. Acceptance Criteria

- [ ] Can model a complete procure-to-pay workflow in database schema
- [ ] Can whiteboard the physical and digital flow of goods from factory to warehouse
- [ ] Can explain AQL sampling to a non-technical stakeholder
- [ ] Can identify 10+ compliance risks in a cross-border shipment
- [ ] Can design role-based access for buyer, supplier, inspector, and freight forwarder

## 6. References

- Incoterms 2020 (ICC Publication)
- ISO 2859 (AQL Sampling)
- World Customs Organization HS Nomenclature
