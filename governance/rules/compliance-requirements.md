# RL-007 — Compliance Requirements

> **Level:** L1 — Security  
> **Enforcement:** Audit  
> **Version:** 1.0.0

---

## 1. Regulatory Landscape

As a global supply chain platform handling trade data, PII, and financial information, EXIMERA TRADE must comply with multiple regulatory frameworks.

## 2. Compliance Matrix

### 2.1 Data Protection

| Regulation | Jurisdiction | Applicability | Key Requirements |
|------------|-------------|---------------|------------------|
| **GDPR** | EU/EEA | All EU personal data | Consent, Right to Erasure, Data Portability, DPO |
| **CCPA/CPRA** | California, US | California residents | Right to Know, Right to Delete, Opt-out of Sale |
| **UK GDPR** | United Kingdom | UK personal data | Post-Brexit equivalent of EU GDPR |
| **PIPL** | China | Chinese personal data | Data localization, security assessment |
| **KVKK** | Turkey | Turkish personal data | Consent, registration with KVKK authority |
| **LGPD** | Brazil | Brazilian personal data | Similar to GDPR framework |

### 2.2 Trade Compliance

| Regulation | Scope | Requirements |
|------------|-------|-------------|
| **Incoterms 2020** | Global | Trade term standardization |
| **HS Convention** | Global | Tariff classification |
| **UCP 600** | Global | Letters of credit |
| **ISF (10+2)** | US | Import security filing |
| **ICS2** | EU | Import control system |
| **CTPAT** | US | Supply chain security certification |
| **Authorized Economic Operator (AEO)** | EU | Customs simplification |

### 2.3 Security Standards

| Standard | Scope | Requirements |
|----------|-------|-------------|
| **ISO 27001** | Global | Information security management system |
| **SOC 2 Type II** | Global | Security, availability, confidentiality |
| **PCI DSS** | Global | Payment card data (if processing payments) |
| **OWASP Top 10** | Global | Web application security |

## 3. Implementation Requirements

### 3.1 GDPR Compliance Measures
- Privacy Policy (translated to all active languages)
- Cookie consent banner with granular opt-in
- Data Processing Agreement (DPA) for all sub-processors
- Data subject request (DSAR) portal
- Data retention schedule by data type
- Data Protection Impact Assessment (DPIA)
- Breach notification process (<72 hours)

### 3.2 Data Retention Schedule

| Data Category | Retention Period | Justification |
|---------------|------------------|---------------|
| User accounts | Until deletion request + 30 days | Service provision |
| Trade documents | 10 years | Legal/regulatory requirement |
| Inspection records | 7 years | Quality dispute window |
| Customs declarations | 10 years | Customs audit requirement |
| API access logs | 1 year | Security monitoring |
| Analytics data | 26 months | Business intelligence |
| Session data | 24 hours | Session management |
| Failed login attempts | 90 days | Security monitoring |

### 3.3 Sub-Processor Management
All third-party services must:
- Have a signed DPA
- Be SOC 2 or ISO 27001 certified (or equivalent)
- Support data residency requirements
- Be documented in the sub-processor list
- Notify of any security incidents within 24 hours

### 3.4 Audit Logging Requirements

| Event Category | What to Log | Retention |
|----------------|-------------|-----------|
| Authentication | Login, logout, failed attempts, 2FA events | 1 year |
| Authorization | Role changes, capability modifications | 1 year |
| Data access | PII views, exports, downloads | 1 year |
| Data modification | Create, update, delete operations | 1 year |
| Admin actions | Plugin changes, setting modifications | 1 year |
| API access | Endpoint, user, IP, response code | 1 year |

## 4. Compliance Audit Schedule

| Audit | Frequency | Conducted By |
|-------|-----------|-------------|
| Internal security review | Quarterly | Security Lead |
| Dependency audit | Per release | Automated (CI) |
| Penetration test | Annually | External firm |
| GDPR compliance audit | Annually | DPO + External |
| ISO 27001 surveillance | Annually | Certification body |
| SOC 2 audit | Annually | External auditor |

## 5. Non-Compliance Response

1. **Identify** — Compliance gap documented
2. **Assess** — Risk level determined (Critical/High/Medium/Low)
3. **Remediate** — Fix implemented within defined timeline:
   - Critical: 24 hours
   - High: 7 days
   - Medium: 30 days
   - Low: 90 days
4. **Verify** — Remediation tested and confirmed
5. **Document** — Finding and resolution recorded
