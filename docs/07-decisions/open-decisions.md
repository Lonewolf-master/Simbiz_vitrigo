# Open Decisions Requiring Approval

This document tracks decisions that have been identified but not yet approved. Each entry includes the decision context, options, recommendation, and the authority needed for approval.

## Open Decision Template

| Field | Description |
|-------|-------------|
| **Decision ID** | Unique identifier (e.g., ODP-0001) |
| **Date Identified** | Date the decision was recognized as open (YYYY-MM-DD) |
| **Title** | Short descriptive title |
| **Status** | Open / Under Review / Approved / Rejected / Deferred |
| **Context** | Background and problem statement |
| **Options** | Alternative approaches with pros/cons |
| **Recommendation** | Recommended approach with rationale |
| **Authority Required** | Who must approve (Product Owner, Tech Lead, Legal, etc.) |
| **Impact** | Documents, features, or timelines affected |
| **Deadline** | Target date for resolution |
| **Traceability** | Links to SRS, requirements, or other sources |

---

## Open Decisions

### ODP-0001: Supported Languages at Launch
- **Date Identified**: 2026-12-12
- **Title**: Define initial language support beyond English
- **Status**: Open
- **Context**: SRS §6.1 states "English initial working language; French needs confirmation." The platform targets Cameroon where French and English are official languages.
- **Options**:
  1. **English only at launch, French post-pilot** — Simpler MVP, add French after validation
  2. **English + French at launch** — Better for Cameroon market, more upfront work
  3. **Configurable i18n framework from start, enable English only** — Build infrastructure, activate languages later
- **Recommendation**: Option 3 — Build i18n infrastructure (CON-0015) with English active; enable French via feature flag post-pilot. Avoids rework and supports market needs.
- **Authority Required**: Product Owner
- **Impact**: 
  - `03-interfaces/ux-ui.md` (localization)
  - `03-interfaces/media-content.md` (content language)
  - `06-operations/configuration.md` (feature flags)
  - FR-0036, FR-0097 (new FR from gap analysis)
- **Deadline**: Before pilot vendor onboarding
- **Traceability**: SRS §6.1, MP §2.6, CON-0015, gap analysis FR-0097

---

### ODP-0002: Default Currency and Multi-Currency Support
- **Date Identified**: 2026-12-12
- **Title**: Define default currency and multi-currency approach
- **Status**: Approved
- **Date Approved**: 2026-12-12
- **Context**: SRS §6.1 states "FCFA/XAF default currency; multi-currency possible." Cameroon uses XAF (Central African CFA Franc).
- **Options**:
  1. **XAF only at launch** — Simple, matches pilot market
  2. **XAF default + ISO 4217 multi-currency framework** — Build for future, enable via config
  3. **USD + XAF at launch** — If targeting international vendors
- **Decision**: Option 2 approved — XAF (ISO 4217 code: XAF) as default display and pricing-entry currency. ISO 4217 multi-currency framework built into data model and API; additional currencies enabled via feature flags and configuration. No hard-coding of XAF in business logic; currency is a configurable parameter per DEC-0006.
- **Rationale**: Matches pilot market (Cameroon uses XAF) while building extensible foundation for future markets. Aligns with SRS §6.1 "configurable parameter" principle and DEC-0006 value-first monetization (configurable commercial parameters).
- **Authority**: Product Owner / Tech Lead
- **Affected Documents**:
  - `02-domain-design/database-schema.md` (price_cents integer, currency CHAR(3) columns)
  - `04-capabilities/product-catalogue-and-storefronts.md` (pricing display, formatting)
  - `06-operations/configuration.md` (currency config, feature flags)
  - FR-0098 (new FR from gap analysis)
- **Deadline**: Before first product uploads
- **Traceability**: SRS §6.1, MP §2.8, CON-0014, gap analysis FR-0098, DEC-0006

---

### ODP-0003: Payment Gateway for Vendor-to-Platform Billing
- **Date Identified**: 2026-12-12
- **Title**: Select payment provider for subscriptions, AI credits, listing capacity
- **Status**: Open
- **Context**: SRS §6.4 lists "Supported payment gateway" as not yet fixed. Monetization (DEC-0006) requires payment processing for vendor-to-platform transactions.
- **Options**:
  1. **Stripe** — Global, good API, supports FCFA via local entity
  2. **Flutterwave** — African focus, supports XAF, mobile money
  3. **Paystack** — African focus, now part of Stripe
  4. **Manual invoicing for pilot, integrate later** — Simplest for pilot, defer integration
- **Recommendation**: Option 4 for pilot (manual invoicing per DEC-0006 "pilot free"), Option 2 or 3 for post-pilot production. Build payment abstraction layer (interface) so provider can be swapped.
- **Authority Required**: Product Owner / Tech Lead
- **Impact**:
  - `04-capabilities/subscriptions-monetization.md`
  - `03-interfaces/api.md` (payment webhook endpoints)
  - `06-operations/configuration.md` (payment provider config)
  - FR-0100 (new FR from gap analysis)
- **Deadline**: Before monetization features enabled (post-pilot)
- **Traceability**: SRS §5.2, §6.4, DEC-0006, gap analysis FR-0100

---

### ODP-0004: Hosting Provider and Deployment Topology
- **Date Identified**: 2026-12-12
- **Title**: Select cloud provider and database deployment model
- **Status**: Open
- **Context**: SRS §6.4 lists "Hosting vendor" and "Database deployment topology" as not yet fixed. DEC-0008 (Modular Monolith First) implies single-region deployment initially.
- **Options**:
  1. **AWS (RDS PostgreSQL, ECS/Fargate, S3, CloudFront)** — Mature, team familiarity
  2. **Google Cloud (Cloud SQL, Cloud Run, Cloud Storage, Cloud CDN)** — Strong managed services
  3. **Azure (Azure Database, Container Apps, Blob Storage, CDN)** — Enterprise integration
  4. **Hetzner/DigitalOcean + self-managed PostgreSQL** — Lower cost, more ops burden
- **Recommendation**: Option 1 or 2 — Managed PostgreSQL (RDS/Cloud SQL) for operational simplicity per DEC-0008. Single region (closest to Cameroon: EU-West or Africa if available). Multi-AZ for HA.
- **Authority Required**: Tech Lead / DevOps
- **Impact**:
  - `06-operations/deployment-ci-cd.md`
  - `06-operations/backup-recovery.md`
  - `02-domain-design/architecture.md` (deployment section)
  - `02-domain-design/database-schema.md` (connection pooling)
- **Deadline**: Before staging environment setup
- **Traceability**: SRS §6.4, §16.2, DEC-0008, DEC-0009

---

### ODP-0005: Verification Evidence Requirements
- **Date Identified**: 2026-12-12
- **Title**: Define documents and process for "Verified Business" status
- **Status**: Open
- **Context**: SRS §6.4 lists "Verification evidence requirements" as not yet fixed. DEC-0007 separates business verification from training certification.
- **Options**:
  1. **Cameroon-specific: Trade register extract, tax ID, ID card** — Local compliance
  2. **Generic: Government-issued business registration, tax certificate, authorized signatory ID** — Extensible
  3. **Tiered: Basic (self-declared), Standard (document upload), Enhanced (in-person/3rd party)** — Progressive trust
- **Recommendation**: Option 2 with Option 3 tiering — Generic document types configurable per market; tiered levels for future trust signals. Pilot: self-declared + admin review.
- **Authority Required**: Product Owner / Legal
- **Impact**:
  - `04-capabilities/vendor-onboarding-verification.md`
  - `02-domain-design/database-schema.md` (verification_documents table or JSONB)
  - `01-product/business-rules.md` (BR-0013, BR-0014)
  - FR-0101 (new FR from gap analysis)
- **Deadline**: Before vendor verification feature built
- **Traceability**: SRS §6.4, §15.3, DEC-0007, gap analysis FR-0101

---

### ODP-0006: Maps/Geolocation Service Provider
- **Date Identified**: 2026-12-12
- **Title**: Select maps/geolocation service for store locations and discovery
- **Status**: Open
- **Context**: SRS §6.2 lists "Maps/geolocation" as external dependency. Gap analysis identified missing FR-0099.
- **Options**:
  1. **Google Maps Platform** — Comprehensive, expensive at scale
  2. **Mapbox** — Developer-friendly, good pricing
  3. **OpenStreetMap + self-hosted (Nominatim, TileServer)** — Free, ops burden
  4. **Defer to post-pilot; use simple lat/lng + text location for MVP** — No external dependency initially
- **Recommendation**: Option 4 for MVP (store location as text + optional lat/lng columns in DB); integrate Mapbox or OSM post-pilot for radius search and map display.
- **Authority Required**: Tech Lead / Product Owner
- **Impact**:
  - `02-domain-design/database-schema.md` (stores table lat/lng columns)
  - `03-interfaces/ux-ui.md` (map display)
  - `04-capabilities/discovery-feed-ranking.md` (location-based ranking)
  - FR-0099 (new FR from gap analysis)
- **Deadline**: Before location-based discovery features
- **Traceability**: SRS §6.2, gap analysis FR-0099

---

### ODP-0007: Concurrency Targets and SLA Definitions
- **Date Identified**: 2026-12-12
- **Title**: Define performance targets for pilot and production
- **Status**: Approved
- **Date Approved**: 2026-12-12
- **Context**: SRS §6.4 lists "Concurrency target, SLA" as not yet fixed. NFR requirements need concrete values.
- **Options**:
  1. **Pilot: 100 concurrent users, <500ms p95 API; Production: 10K concurrent, <200ms p95** — Gradual scaling
  2. **Define specific NFR-XXXX values now based on SRS §8 categories** — Front-load performance engineering
  3. **Load test during pilot to establish baselines, then set SLAs** — Data-driven
- **Decision**: Option 3 approved — Pilot with observability (NFR-XXXX instrumented), load test with simulated traffic during pilot, then define SLA targets for production based on measured baselines. Avoids premature optimization.
- **Pilot Capacity Objectives** (for planning, not commitments):
  - Traffic: ~100 concurrent users, ~1,000 daily active users
  - Media: ~500 product uploads/day, ~2 GB/day media ingestion
  - Latency: <500ms p95 API (measured via observability)
  - Availability: 99.5% (excluding planned maintenance)
  - Backup: RPO 1 hour, RTO 4 hours (managed PostgreSQL)
  - Incident coverage: Business hours (WAT) with on-call escalation
- **Authority**: Tech Lead / Product Owner
- **Affected Documents**:
  - `01-product/non-functional-requirements.md` (NFR-XXXX values)
  - `06-operations/deployment-ci-cd.md` (capacity planning)
  - `05-security-quality/audit-and-observability.md` (monitoring thresholds)
  - `06-operations/configuration.md` (capacity config)
- **Deadline**: End of pilot phase
- **Traceability**: SRS §6.4, §8, §14, §16, MP §2.9, DEC-0008, ODP-0004

---

### ODP-0008: Content Retention Periods
- **Date Identified**: 2026-12-12
- **Title**: Define data retention and deletion schedules
- **Status**: Approved
- **Date Approved**: 2026-12-12
- **Context**: SRS §6.4 lists "Content-retention periods" as not yet fixed. DEC-0014 (Soft Deletion) and privacy constraints (CON-0024–CON-0028) require defined policies.
- **Options**:
  1. **Regulatory minimum: 7 years for transaction records, 3 years for analytics, immediate on user request for personal data** — Compliance-first
  2. **Business-aligned: 2 years active, 5 years archive, anonymized after** — Balances analytics and privacy
  3. **Per-entity configurable: each table/feature has retention policy via config** — Maximum flexibility
- **Decision**: Option 2 with Option 3 configurability approved — Base policy: 2 years active retention, 5 years archive, anonymized after. Per-entity configurable retention policies via configuration. Aligns with Cameroon OHADA (7-year accounting records), GDPR (right to erasure), and platform business needs. Soft deletion (DEC-0014) applied where audit/moderation needs require history.
- **Rationale**: Balances analytics value, privacy compliance, and operational simplicity. Configurable per entity allows future market adaptation without code changes.
- **Authority**: Legal / Product Owner / Tech Lead
- **Affected Documents**:
  - `05-security-quality/security-privacy.md`
  - `05-security-quality/audit-and-observability.md`
  - `06-operations/backup-recovery.md`
  - `02-domain-design/data-integrity.md` (audit log retention)
  - CON-0024–CON-0028
- **Deadline**: Before pilot data accumulation
- **Traceability**: SRS §6.4, §10.2, §15.2, DEC-0014, CON-0024–CON-0028

---

### ODP-0009: AI Provider Selection for Marketing Studio
- **Date Identified**: 2026-12-12
- **Title**: Select AI model providers for text, image, video generation
- **Status**: Open
- **Context**: SRS §6.2 lists "AI model/media-generation providers" as external dependency. DEC-0012 requires governance. Gap analysis FR-0084–FR-0086.
- **Options**:
  1. **OpenAI (GPT-4o, DALL-E 3, Sora when available)** — Leading capabilities, high cost
  2. **Anthropic (Claude) + Stability AI (Stable Diffusion) + Runway (video)** — Best-of-breed, multi-vendor
  3. **Open-source self-hosted (Llama, Stable Diffusion, CogVideo)** — Data sovereignty, high GPU cost
  4. **Abstraction layer supporting multiple providers, start with one** — Vendor flexibility, avoid lock-in
- **Recommendation**: Option 4 — Build provider abstraction (interface) from start; pilot with single provider (Option 1 or 2); enable multi-provider routing post-pilot. Governance (DEC-0012) applies regardless of provider.
- **Authority Required**: Tech Lead / Product Owner / Legal
- **Impact**:
  - `04-capabilities/ai-capabilities.md`
  - `03-interfaces/api.md` (AI generation endpoints)
  - `06-operations/configuration.md` (AI provider config)
  - FR-0084–FR-0086
- **Deadline**: Before AI studio development starts
- **Traceability**: SRS §6.2, §7.8, §15.5, DEC-0012, gap analysis FR-0084–FR-0086

---

### ODP-0010: Search Service Implementation
- **Date Identified**: 2026-12-12
- **Title**: Choose search technology for product and store discovery
- **Status**: Open
- **Context**: SRS §6.2 lists "Search" as external dependency. Discovery feeds (FR-0067–FR-0072) require search/indexing.
- **Options**:
  1. **PostgreSQL full-text search + pg_trgm** — Simple, no extra infra, good for pilot
  2. **Elasticsearch / OpenSearch** — Powerful, scales, extra ops
  3. **Meilisearch / Typesense** — Developer-friendly, lighter than ES
  4. **Algolia** — Managed, expensive at scale
- **Recommendation**: Option 1 for pilot (PostgreSQL FTS + trigram indexes); evaluate Option 2 or 3 for production if search relevance/scale demands it. Avoids premature infra.
- **Authority Required**: Tech Lead
- **Impact**:
  - `02-domain-design/database-schema.md` (indexes, search vectors)
  - `04-capabilities/discovery-feed-ranking.md`
  - `03-interfaces/api.md` (search endpoints)
- **Deadline**: Before discovery feed implementation
- **Traceability**: SRS §6.2, §7.4, FR-0067–FR-0072

---

## Decision Status Summary

| Decision ID | Title | Status | Deadline |
|-------------|-------|--------|----------|
| ODP-0001 | Supported Languages at Launch | Open | Before pilot onboarding |
| ODP-0002 | Default Currency & Multi-Currency | Open | Before first product uploads |
| ODP-0003 | Payment Gateway for Vendor Billing | Open | Before monetization (post-pilot) |
| ODP-0004 | Hosting Provider & Deployment | Open | Before staging setup |
| ODP-0005 | Verification Evidence Requirements | Open | Before verification feature |
| ODP-0006 | Maps/Geolocation Service | Open | Before location-based discovery |
| ODP-0007 | Concurrency Targets & SLAs | Open | End of pilot phase |
| ODP-0008 | Content Retention Periods | Open | Before pilot data accumulation |
| ODP-0009 | AI Provider Selection | Open | Before AI studio development |
| ODP-0010 | Search Service Implementation | Open | Before discovery feed |

---

## Resolution Process

1. **Identify**: Document the open decision using the template above
2. **Research**: Gather requirements, constraints, and stakeholder input
3. **Propose**: Write recommendation with options analysis
4. **Review**: Circulate to required authorities
5. **Approve**: Record decision in `decision-log.md` with DEC-XXXX ID
6. **Update**: Modify all affected documents to reflect decision
7. **Close**: Update this file — move resolved decision to decision-log.md

---

*This document is the working register of unresolved decisions. Decisions approved by the appropriate authority are moved to the Decision Log (`decision-log.md`) and this file is updated accordingly.*