# AR-001 — System Overview

> **Version:** 1.0.0  
> **Scope:** High-Level Architecture

---

## 1. System Context Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                         END USERS                                │
│  Buyers │ Suppliers │ Inspectors │ Freight Forwarders │ Admins  │
└──────┬──────────┬──────────┬──────────────┬──────────────┬──────┘
       │          │          │              │              │
       ▼          ▼          ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────────┐
│                    EXIMERA TRADE PLATFORM                        │
│                                                                  │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────────┐    │
│  │ Corporate │  │ Customer │  │ Supplier │  │ AI-Powered   │    │
│  │ Website   │  │ Portal   │  │ Portal   │  │ Supply Chain │    │
│  │ (Phase 1) │  │ (Phase 2)│  │ (Phase 3)│  │ (Phase 4)    │    │
│  └──────────┘  └──────────┘  └──────────┘  └──────────────┘    │
│                                                                  │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │              WordPress Core + Custom Plugins              │   │
│  └──────────────────────────────────────────────────────────┘   │
└──────┬──────────┬──────────┬──────────────┬──────────────┬──────┘
       │          │          │              │              │
       ▼          ▼          ▼              ▼              ▼
┌─────────────────────────────────────────────────────────────────┐
│                      EXTERNAL SYSTEMS                            │
│  Carriers │ Customs │ Insurers │ ERPs │ WMS │ Payment Gateways   │
└─────────────────────────────────────────────────────────────────┘
```

## 2. Layered Architecture

```
┌──────────────────────────────────────────┐
│           PRESENTATION LAYER              │
│  Theme (Tailwind + React) │ Block Editor  │
│  Responsive │ i18n │ RTL │ Accessibility  │
├──────────────────────────────────────────┤
│              API LAYER                    │
│  REST API │ WPGraphQL │ Webhooks          │
│  Auth (JWT + Nonce) │ Rate Limiting       │
├──────────────────────────────────────────┤
│           BUSINESS LOGIC LAYER            │
│  Service Classes │ Domain Models          │
│  Workflow Engines │ Validation            │
├──────────────────────────────────────────┤
│              DATA LAYER                   │
│  WordPress DB │ Custom Tables │ Redis      │
│  Elasticsearch │ File Storage (S3)        │
├──────────────────────────────────────────┤
│           INFRASTRUCTURE LAYER             │
│  Nginx │ PHP-FPM │ Docker │ K8s (Phase 3+)│
│  CDN │ WAF │ Monitoring │ Backups         │
└──────────────────────────────────────────┘
```

## 3. Phase 1 Architecture (Corporate Website)

```
Internet
    │
    ▼
┌──────────┐
│  CDN     │ (Cloudflare — DDoS, caching, WAF)
└────┬─────┘
     │
     ▼
┌──────────┐
│  Nginx   │ (Reverse proxy, gzip, HTTPS, static files)
└────┬─────┘
     │
     ▼
┌──────────────┐
│  PHP-FPM     │ (PHP 8.2+, OPcache)
│  WordPress   │
│  ┌─────────┐ │
│  │ Theme   │ │  eximera-theme (Tailwind + React)
│  │ Plugins │ │  eximera-core, eximera-seo, eximera-multilingual
│  └─────────┘ │
└──────┬───────┘
       │
       ▼
┌──────────────────┐
│  Redis           │ (Object cache, session store)
├──────────────────┤
│  MariaDB         │ (Primary DB)
├──────────────────┤
│  S3-compatible   │ (Media uploads)
└──────────────────┘
```

## 4. Phase 2-4 Architecture Evolution

### Phase 2: Customer Portal
- + User authentication (JWT + WordPress)
- + Custom REST API endpoints
- + Customer dashboard (React SPA embedded in WordPress)
- + Action Scheduler for async tasks

### Phase 3: Supplier Portal
- + WordPress Multisite (optional — subdomain per supplier)
- + WPGraphQL for complex data queries
- + Elasticsearch for supplier search
- + Real-time notifications (WebSocket)

### Phase 4: AI Platform
- + ML microservice (Python/FastAPI)
- + Message queue (RabbitMQ/Kafka)
- + AI model endpoints: risk scoring, demand forecasting, OCR
- + Kubernetes orchestration
- + Data warehouse (analytics/reporting)

## 5. Key Architectural Decisions

| Decision | Rationale |
|----------|-----------|
| WordPress monolith first | Speed to market, proven CMS capabilities |
| Custom tables for domain data | Relational integrity, query performance |
| API-first all features | Headless-ready, mobile-ready, integration-ready |
| Plugin per business domain | Independent development, testing, deployment |
| React for interactive UIs | SPA-like dashboards within WordPress |
| Redis for object cache | Persistence, data structures, pub/sub for Phase 3+ |
| Docker from day one | Consistent environments, easy onboarding |
