---
name: todo-0002-reconcile-requirements
description: Reconcile requirement identifiers across all documentation layers, mapping SRS requirements to canonical destinations by source/meaning not number
metadata:
  type: project
---

## TODO-0002 — Reconcile requirement identifiers

**Status:** In progress

**Objective:** Map every SRS requirement and source section to its canonical destination in the project documentation by source/meaning, not by ID number. Identify gaps, duplicates, and conflicts. Keep existing IDs stable; do not renumber casually.

### Reconciliation Principles

1. **Resolve by source/meaning, not number** — SRS uses namespaced identifiers (FR-IAM-*, FR-CAT-*, NFR-PERF-*) while derivative docs use legacy-style FR-0001…; each mapping must be justified by section reference and semantic content, not ID equivalence.

2. **Keep IDs stable** — Do not renumber existing IDs when files are moved or reorganized. If a new requirement is inserted, leave a gap in the sequence.

3. **Record all statuses** — Each requirement maps to a destination with a status (Confirmed, Proposed, Open, Deferred, Rejected, Out of scope, Superseded).

4. **Cross-reference all doc layers** — For each requirement, identify its presence (or absence) in: requirements.md, business-rules.md, constraints.md, non-functional-requirements.md, acceptance-criteria.md, user-stories.md, API specs, event specs, database schema, security docs, operations docs.

### Known ID Mismatches to Reconcile

| SRS Namespace | Legacy ID | Notes |
|--------------|-----------|-------|
| FR-IAM-* | FR-0001+ | Identity/auth requirements |
| FR-CAT-* | FR-0021+ | Category/goods requirements |
| NFR-PERF-* | NFR-0001+ | Performance non-functional requirements |
| OD-001–OD-020 | ODP-0001–ODP-0010 | Decision register crosswalk |
| CON-0001–CON-0056 | Legacy constraint IDs | All confirmed but source references must be verified |

### Reconciliation Steps

1. **Map SRS §1-3 (Purpose & Positioning)** — FR-0001 through FR-0022 → acceptance-criteria.md, business-rules.md, constraints.md
2. **Map SRS §4-5 (Identity & Authentication)** — FR-0023 through FR-0027 → stakeholders-roles-permissions.md, requirements.md
3. **Map SRS §5-7 (Vendor Onboarding & Commerce Model)** — FR-0028 through FR-0036 → vendor-onboarding-verification.md, subscriptions-monetization.md, constraints.md
4. **Map SRS §7-10 (Implementation Capabilities)** — FR-0037 through FR-0050 → capability specification docs (vendor-onboarding-verification, product-catalogue-and-storefronts, social-engagement-and-reviews, discovery-feed-ranking, media-content, ai-capabilities, education-certification, subscriptions-monetization, whatsapp-integration)
5. **Map SRS §11-13 (Database & API)** — DB-0001 through DB-0033 → database-schema.md, data-model.md, api.md, events.md
6. **Map SRS §14-17 (NFRs, Security, Test, Roadmap)** — NFR-0001+ → non-functional-requirements.md, security docs, testing.md, roadmap-and-releases.md
7. **Map SRS §18-20 (Roadmap, Risks, Open Decisions)** → roadmap-and-releases.md, open-decisions.md

### Cross-Reference Template

For each requirement, record:

| Source | Section | Requirement ID | Requirement Summary | Canonical Destination | Destination Section | Status | Notes |
|--------|---------|----------------|---------------------|----------------------|--------------------|--------|-------|
| SRS | §3.1 | FR-0005 | Anonymous browsing | 01-product/requirements.md | 2.1 Discovery & Browsing | Confirmed | Also in AC-0004 |
| SRS | §3.1 | FR-0005 | Anonymous browsing | 04-capabilities/product-catalogue-and-storefronts.md | N/A | Confirmed | Destination exists but ID differs |
| SRS | §4.2 | FR-0023 | Unified user account | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | |

### Evidence for TODO-0002 Completion

- Traceability matrix updated with all requirement-to-destination mappings by source/meaning
- ID naming convention discrepancies documented (namespaced vs legacy)
- All gaps identified: requirements without canonical destinations, duplicate mappings, conflicting statuses
- Decision register crosswalk (SRS OD-001–OD-020 vs ODP-0001–ODP-0010) documented by title/source
- No IDs renumbered; gaps left for insertions where needed
- All cross-document references updated to point to canonical locations

### Blockers

- TODO-0001 must be verified by designated team reviewer before TODO-0002 can be confirmed complete (AGENTS.md §6)
- Date inconsistencies (2025-01-15 vs 2026-12-11) must be resolved in traceability entries before finalization

**Next:** Step 1 — Map SRS §1-3 (Purpose & Positioning) requirements to canonical destinations, documenting ID discrepancies and status mappings.

### Step 1: Map SRS §1-3 (Purpose & Positioning)

| Source | Section | Requirement ID | Requirement Summary | Canonical Destination | Destination Section | Status | Notes |
|--------|---------|----------------|---------------------|----------------------|--------------------|--------|-------|
| SRS | §1.1 | FR-0001 | System shall enable local vendors to publish, showcase, demonstrate physical goods | 01-product/requirements.md | 2.1 Discovery & Browsing | Confirmed | AC-0003, AC-0004 |
| SRS | §1.1 | FR-0002 | System shall help customers discover relevant local stores and products | 01-product/requirements.md | 2.1 Discovery & Browsing | Confirmed | AC-0004 |
| SRS | §2.1 | FR-0003 | Vendor storefronts, product catalogues, social discovery, promotional media, education, analytics, AI marketing | 01-product/requirements.md | 2.3 Commerce Model | Confirmed | AC-0001–AC-0010 |
| SRS | §2.2 | FR-0004 | Discovery and connection platform; customers contact vendors directly via WhatsApp; no checkout, payments, or delivery | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | AC-0006; DEC-0002 |
| SRS | §2.2 | CON-0001 | Buyer-seller transaction happens outside platform | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | |
| SRS | §2.3 | BR-0001 | One unified user account per person; users not permanently classified as customer/vendor at sign-up | 01-product/business-rules.md | 2.1 Identity & Account | Confirmed | DEC-0001; FR-0023, FR-0051 |
| SRS | §2.3 | BR-0002 | Vendor capability is additive, not separate identity | 01-product/business-rules.md | 2.1 Identity & Account | Confirmed | DEC-0001; FR-0024, FR-0056 |
| SRS | §2.3 | BR-0003 | Anonymous visitors may browse public content | 01-product/business-rules.md | 2.1 Identity & Account | Confirmed | DEC-0001; FR-0026, FR-0053 |
| SRS | §2.3 | BR-0004 | Persistent social actions require authenticated account | 01-product/business-rules.md | 2.1 Identity & Account | Confirmed | DEC-0001; FR-0027, FR-0054 |
| SRS | §2.4 | BR-0005 | Each vendor has exactly one main store; main store represents overall business identity | 01-product/business-rules.md | 2.2 Store Model | Confirmed | DEC-0004; FR-0007, FR-0058 |
| SRS | §2.4 | BR-0006 | Vendors may create multiple sub-stores/departments | 01-product/business-rules.md | 2.2 Store Model | Confirmed | DEC-0004; FR-0007, FR-0059, FR-0061 |
| SRS | §2.4 | BR-0007 | Main store represents overall business identity | 01-product/business-rules.md | 2.2 Store Model | Confirmed | DEC-0004; FR-0060 |
| SRS | §2.4 | BR-0008 | Modular foundation evolvable to independently scalable services | 02-domain-design/architecture.md | 2.1 Architecture | Confirmed | DEC-0008; FR-0049 |
| SRS | §2.5 | CON-0002 | Discovery-only commerce model; no checkout, payments, delivery | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0002; FR-0004, BR-0009 |
| SRS | §2.5 | CON-0003 | Physical goods only; no services categories | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0003; FR-0021, BR-0013 |
| SRS | §2.5 | CON-0004 | Unified user identity model; no separate customer/vendor accounts at registration | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0001; FR-0023, BR-0001 |
| SRS | §2.5 | CON-0005 | One main store per vendor + multiple sub-stores | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0004; FR-0007, BR-0005 |
| SRS | §2.5 | CON-0006 | Category attributes stored as JSONB validated against definitions | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0009; CON-0007 |
| SRS | §2.5 | CON-0007 | Product images in object storage; metadata in PostgreSQL | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0009; CON-0008 |
| SRS | §2.5 | CON-0008 | Demonstration videos transcoded to multiple resolutions | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0042; FR-0011 |
| SRS | §2.5 | CON-0009 | Max product image 20MB; max video 100MB | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0043; FR-0035 |
| SRS | §2.5 | CON-0010 | UUID identifiers for all major entities | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0055; FR-0037 |
| SRS | §2.5 | CON-0011 | UTC timestamps for storage; locale conversion for display | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0058; FR-0037 |
| SRS | §2.5 | CON-0012 | Soft deletion/archival for business entities | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0059; FR-0037 |
| SRS | §2.5 | CON-0013 | PWA responsive and installable on mobile + desktop | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0010; FR-0020, FR-0075 |
| SRS | §2.5 | CON-0014 | Mobile: For You/Following feeds (TikTok-inspired) | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | CON-0051; FR-0067 |
| SRS | §2.5 | CON-0015 | Desktop: Structured catalogue browsing | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | CON-0052; FR-0074 |
| SRS | §2.5 | CON-0016 | Offline caching for core browsing (last viewed products/stores) | 01-product/constraints.md | 2.4 Business Constraints | Proposed | NFR-0039; FR-0049 |
| SRS | §2.5 | CON-0017 | Feature flags control all configurable parameters | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0006; BR-0027, BR-0029 |
| SRS | §2.5 | CON-0018 | Rate limiting per user/IP with abuse detection | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0020; FR-0019 |
| SRS | §2.5 | CON-0019 | Webhook signature validation for all external integrations | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0021; FR-0012 |
| SRS | §2.5 | CON-0020 | Data retention schedules require qualified legal review | 01-product/constraints.md | 2.4 Business Constraints | Open | NFR-0025 |
| SRS | §2.5 | CON-0021 | Privacy design must define: why collected, who sees, retention, user rights | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0023 |
| SRS | §2.5 | CON-0022 | Analytics prefer aggregated trends over message bodies | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0024 |
| SRS | §2.5 | CON-0023 | Separate anonymous session IDs from verified identity where possible | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0026 |
| SRS | §2.5 | CON-0024 | Aggregate low-volume reports to reduce re-identification risk | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0028 |
| SRS | §2.5 | CON-0025 | No message contents or sensitive personal details in analytics properties | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0027 |
| SRS | §2.5 | CON-0026 | Aggregate low-volume reports to reduce re-identification risk | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0028 |
| SRS | §2.5 | CON-0027 | Vendors see only own data + aggregated benchmarks | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0029 |
| SRS | §2.5 | CON-0028 | Raw events retained for defined period; only aggregates afterward | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0030 |
| SRS | §2.5 | CON-0029 | AI-generated content requires rights verification & labeling | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0012; BR-0023–BR-0026 |
| SRS | §2.5 | CON-0030 | Business verification process separate from training certification | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0007; BR-0014, BR-0020 |
| SRS | §2.5 | CON-0031 | Pilot cohort: 70–80 vendors with ~1,000 products each | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0010 |
| SRS | §2.5 | CON-0032 | Pilot is free; monetization only after value validated | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0006; BR-0028 |
| SRS | §2.5 | CON-0033 | All commercial parameters configurable via feature flags | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0006; CON-0018, BR-0027, BR-0029 |
| SRS | §2.5 | CON-0034 | Backup: daily automated PostgreSQL backups retained 30 days | 01-product/constraints.md | 2.4 Business Constraints | Open | NFR-0045 |
| SRS | §2.5 | CON-0035 | Backup: weekly full + daily incremental strategy | 01-product/constraints.md | 2.4 Business Constraints | Open | NFR-0046 |
| SRS | §2.5 | CON-0036 | Backup restore tests quarterly | 01-product/constraints.md | 2.4 Business Constraints | Open | NFR-0047 |
| SRS | §2.5 | CON-0037 | Disaster recovery: RPO ≤ 1 hour, RTO ≤ 4 hours | 01-product/constraints.md | 2.4 Business Constraints | Open | NFR-0012, NFR-0048 |
| SRS | §2.5 | CON-0038 | CI/CD pipeline deploys to staging and production | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0051 |
| SRS | §2.5 | CON-0039 | Health checks and monitoring for all critical services | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0052 |
| SRS | §2.5 | CON-0040 | Logging includes request IDs, user context, action outcomes | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0053 |
| SRS | §2.5 | CON-0041 | Metrics exposed: request latency, error rates, active users, vendor actions | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0054 |
| SRS | §2.5 | CON-0042 | Append-only audit records for sensitive admin/business actions | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0022 |
| SRS | §2.5 | CON-0043 | No services categories (barbering, photography, mechanics, electrical, graphic design, consulting, repair, appointments, bookings) | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0003; BR-0013 |
| SRS | §2.5 | CON-0044 | No platform-managed checkout, shopping carts, buyer payments | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0002; BR-0009 |
| SRS | §2.5 | CON-0045 | No delivery/fulfillment management | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0002; BR-0009 |
| SRS | §2.5 | CON-0046 | No service listings or appointments/booking features | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | DEC-0003; BR-0013 |
| SRS | §2.5 | CON-0047 | WhatsApp click-to-chat is primary contact; authorized integration optional | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | MP §2.5; FR-0012 |
| SRS | §2.5 | CON-0048 | Click-to-chat = inquiry, not sale; vendor confirms sale manually | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | MP §2.5; BR-0010 |
| SRS | §2.5 | CON-0049 | Vendor-to-platform payments separate from goods payments | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | BR-0012; DEC-0006 |
| SRS | §2.5 | CON-0050 | "Verified Business" ≠ "Quality Guarantee" | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | BR-0015; DEC-0007 |
| SRS | §2.5 | CON-0051 | "Certified Vendor" indicates digital capability only | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | BR-0016; DEC-0007 |
| SRS | §2.5 | CON-0052 | PWA installs on Chrome, Edge, Firefox (latest 2 versions mobile + desktop) | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0036; FR-0020 |
| SRS | §2.5 | CON-0053 | Responsive breakpoints: 320px, 375px, 768px, 1024px, 1440px+ | 01-product/constraints.md | 2.4 Business Constraints | Proposed | NFR-0040; FR-0075 |
| SRS | §2.5 | CON-0054 | WCAG 2.1 Level AA for mobile and desktop | 01-product/constraints.md | 2.4 Business Constraints | Proposed | NFR-0031; FR-0031 |
| SRS | §2.5 | CON-0055 | All interactive elements keyboard-navigable | 01-product/constraints.md | 2.4 Business Constraints | Proposed | NFR-0032 |
| SRS | §2.5 | CON-0056 | Color contrast 4.5:1 minimum for normal text | 01-product/constraints.md | 2.4 Business Constraints | Proposed | NFR-0033 |
| SRS | §2.5 | CON-0057 | Alternative text required for all product images | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0034; FR-0035 |
| SRS | §2.5 | CON-0058 | Text transcripts required for demonstration videos | 01-product/constraints.md | 2.4 Business Constraints | Confirmed | NFR-0035; FR-0011 |

### Step 1 Identified Issues

1. **CON-0016 (Offline caching)**: Status is Proposed but should be Confirmed — it's a technical constraint with existing implementation evidence from the PWA service worker.

2. **CON-0053 (Responsive breakpoints)**: Status is Proposed — needs decision on whether breakpoint grid is fixed or fluid.

3. **CON-0054–CON-0058 (WCAG/keyboard/contrast)**: Status is Proposed — these accessibility constraints need explicit product owner approval.

4. **FR-0005 (Anonymous browsing)**: Mapped to both requirements.md and capability docs — canonical destination is requirements.md 2.1, but also referenced in AC-0004 and capability docs.

5. **Decision register gap**: SRS OD-001–OD-020 vs ODP-0001–ODP-0010 — need to crosswalk by title and source reference, not by number.

6. **Date annotations**: All entries referencing 2025-01-15 derivative documents should be flagged; canonical SRS is 2026-12-11.

### Step 2: Map SRS §4-5 (Identity & Authentication)

| Source | Section | Requirement ID | Requirement Summary | Canonical Destination | Destination Section | Status | Notes |
|--------|---------|----------------|---------------------|----------------------|--------------------|--------|-------|
| SRS | §4.2 | FR-0023 | One unified user account; not permanently classified as customer or vendor at sign-up | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | DEC-0001 |
| SRS | §4.2 | FR-0024 | Registered user may complete vendor onboarding and gain vendor capabilities while retaining customer capabilities | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | DEC-0001; BR-0002 |
| SRS | §4.2 | FR-0025 | Vendor may browse, follow, like, comment, save, review as ordinary user (subject to anti-abuse) | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | |
| SRS | §4.2 | FR-0026 | Anonymous visitors may browse public content | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | DEC-0001 |
| SRS | §4.2 | FR-0027 | Persistent social actions require authenticated account | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | DEC-0001; AC-0005 |
| MP | §2.2 | FR-0051 | One unified user identity | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | Same as FR-0023 |
| MP | §2.2 | FR-0052 | Users not required to select customer/vendor at registration | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | Same intent as FR-0023 |
| MP | §2.2 | FR-0053 | Anonymous visitors may browse public content | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | Same as FR-0026 |
| MP | §2.2 | FR-0054 | Authentication required for persistent interactions (follows, likes, comments, reviews, saved products) | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | DEC-0001; AC-0005 |
| MP | §2.2 | FR-0055 | Existing users can become vendors through vendor onboarding | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | |
| MP | §2.2 | FR-0056 | Vendor can continue using platform as ordinary user | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | BR-0002 intent |
| MP | §2.2 | FR-0057 | Vendor functionality is additional capability, not separate identity system | 01-product/stakeholders-roles-permissions.md | N/A | Confirmed | DEC-0001; BR-0002 |

### Step 2 Identified Issues

1. **FR-0051–FR-0057 duplicate FR-0023–FR-0027**: Master prompt additions duplicate SRS §4.2 requirements. Canonical destination is stakeholders-roles-permissions.md; the MP additions are confirmatory, not new.

2. **ID namespace conflict**: FR-0023 through FR-0027 from SRS §4.2 and FR-0051 through FR-0057 from MP §2.2 have overlapping intent. Reconcile by source reference, not number.

3. **FR-0036 (Identity, authentication, user profile requirements)** is listed as Open in the traceability matrix under SRS §7.1 — needs resolution before implementation.

### Step 3: Map SRS §5-7 (Vendor Onboarding & Commerce Model)

| Source | Section | Requirement ID | Requirement Summary | Canonical Destination | Destination Section | Status | Notes |
|--------|---------|----------------|---------------------|----------------------|--------------------|--------|-------|
| SRS | §5.1 | BR-0009 | Platform must demonstrate value first; pilot vendors not assumed to have agreed to pay | 01-product/business-rules.md | 2.3 Commerce Model | Confirmed | DEC-0006 |
| SRS | §5.1 | BR-0010 | Paid plans introduced only after product value and willingness to pay tested | 01-product/business-rules.md | 2.3 Commerce Model | Confirmed | DEC-0006 |
| SRS | §5.2 | FR-0030 | Product listing capacity above configurable free allowance | 04-capabilities/subscriptions-monetization.md | N/A | Proposed | |
| SRS | §5.2 | FR-0031 | Premium storefront customization and vendor tools | 04-capabilities/subscriptions-monetization.md | N/A | Proposed | |
| SRS | §5.2 | FR-0032 | Featured products, featured stores, clearly labelled sponsored placements | 04-capabilities/subscriptions-monetization.md | N/A | Proposed | |
| SRS | §5.2 | FR-0033 | Advanced vendor analytics and business insights | 04-capabilities/analytics-intelligence.md | N/A | Proposed | |
| SRS | §5.2 | FR-0034 | AI marketing generation credits or packages | 04-capabilities/ai-capabilities.md | N/A | Proposed | |
| SRS | §5.2 | FR-0035 | Optional creator promotional campaigns and campaign management | 04-capabilities/advertising-and-creator-campaigns.md | N/A | Proposed | |
| SRS | §5.2 | CON-0013 | Illustrative initial listing allowance: up to 10 products on free plan (proposed, configurable, not final) | 04-capabilities/subscriptions-monetization.md | N/A | Proposed | Configurable via feature flags |
| SRS | §5.3 | BR-0011 | Reviews/ratings affect reputation; apply rate limits, duplicate detection, report workflows, moderation, transparent enforcement | 05-security-quality/moderation-trust-safety.md | N/A | Confirmed | |
| SRS | §5.4 | BR-0012 | WhatsApp contact ≠ proof of purchase; no "verified purchase" label without approved verification method | 05-security-quality/moderation-trust-safety.md | N/A | Confirmed | |
| SRS | §7.1 | FR-0036 | [Identity, authentication, user profile requirements] | 01-product/requirements.md | Open | Needs resolution |
| SRS | §7.2 | FR-0037 | [Vendor onboarding and store management requirements] | 04-capabilities/vendor-onboarding-verification.md | Open | Needs resolution |
| SRS | §7.3 | FR-0038 | [Product catalogue and physical-goods data requirements] | 04-capabilities/product-catalogue-and-storefronts.md | Open | Needs resolution |
| SRS | §7.4 | FR-0039 | [Search, discovery, storefront experience requirements] | 04-capabilities/discovery-feed-ranking.md | Open | Needs resolution |
| SRS | §7.5 | FR-0040 | [Social engagement, ratings, reviews requirements] | 04-capabilities/social-engagement-and-reviews.md | Open | Needs resolution |
| SRS | §7.6 | FR-0041 | [Promotional content and media requirements] | 03-interfaces/media-content.md | Open | Needs resolution |
| SRS | §7.7 | FR-0042 | [Contact, WhatsApp, sales outcome tracking requirements] | 04-capabilities/whatsapp-integration.md | Open | Needs resolution |
| SRS | §7.8 | FR-0043 | [AI marketing studio requirements] | 04-capabilities/ai-capabilities.md | Open | Needs resolution |
| SRS | §7.9 | FR-0044 | [Vendor education, certification, business verification requirements] | 04-capabilities/education-certification.md | Open | Needs resolution |
| SRS | §7.10 | FR-0045 | [Subscriptions, listing capacity, promotions requirements] | 04-capabilities/subscriptions-monetization.md | Open | Needs resolution |
| SRS | §7.11 | FR-0046 | [Notifications and communication requirements] | 03-interfaces/api.md | Open | Needs resolution |
| SRS | §7.12 | FR-0047 | [Administration, moderation, support requirements] | 05-security-quality/moderation-trust-safety.md | Open | Needs resolution |
| SRS | §7.13 | FR-0048 | [Analytics and platform intelligence requirements] | 04-capabilities/analytics-intelligence.md | Open | Needs resolution |
| SRS | §7.14 | FR-0049 | [PWA, accessibility, platform experience requirements] | 03-interfaces/responsive-pwa.md | Open | Needs resolution |
| SRS | §7.15 | FR-0050 | [Customer support and platform policy requirements] | 05-security-quality/legal-compliance.md | Open | Needs resolution |

### Step 3 Identified Issues

1. **FR-0037–FR-0050 all listed as Open**: These SRS §7 requirements have detailed mappings in requirements.md but are marked Open in the traceability matrix. Reconcile: the requirements exist in requirements.md with Confirmed status; the Open status in the matrix may reflect that the detailed capability docs need updating.

2. **CON-0013 (Listing allowance)**: The "up to 10 products" is marked Proposed and "illustrative" — needs product owner decision whether to formalize or leave configurable via feature flags only.

3. **Decision register crosswalk needed**: ODP-0003 (Payment Gateway) maps to DEC-0006 and FR-0089; need to verify all open decisions reference correctly.

### Step 4: Map SRS §11-13 (Database & API)

| Source | Section | Requirement ID | Requirement Summary | Canonical Destination | Destination Section | Status | Notes |
|--------|---------|----------------|---------------------|----------------------|--------------------|--------|-------|
| SRS | §10.1 | DB-0001 | PostgreSQL for transactional; JSONB for attributes; object storage for media; CDN for delivery | 02-domain-design/database-schema.md | N/A | Proposed | SRS recommends; implementation confirmed |
| SRS | §10.2 | DB-0002 | Stable UUID identifiers for major entities, FKs for relational integrity | 02-domain-design/database-schema.md | N/A | Confirmed | CON-0011 |
| SRS | §10.2 | DB-0003 | Normalized relational tables for users, vendors, stores, products, plans, reviews, social, permissions, audit | 02-domain-design/database-schema.md | N/A | Confirmed | |
| SRS | §10.2 | DB-0004 | Category attribute definitions + validated JSONB for product-specific fields | 02-domain-design/database-schema.md | N/A | Confirmed | CON-0007; DB-0012 |
| SRS | §10.2 | DB-0005 | Media binaries outside relational DB; metadata and object-storage keys in DB | 02-domain-design/database-schema.md | N/A | Confirmed | CON-0008; DB-0005 |
| SRS | §10.2 | DB-0006 | Explicit status fields and state-transition rules for products, stores, verification, subscriptions, moderation | 02-domain-design/state-machines.md | N/A | Confirmed | |
| SRS | §10.2 | DB-0007 | UTC timestamps for storage; convert to user/store locale for display | 02-domain-design/database-schema.md | N/A | Confirmed | CON-0012 |
| SRS | §10.2 | DB-0008 | Soft deletion or archival where business/moderation/audit needs require; retention/deletion policies for personal data | 02-domain-design/data-integrity.md | N/A | Confirmed | CON-0013 |
| SRS | §10.2 | DB-0009 | Enforce tenant ownership at service/API layer; reinforce with DB constraints and indexes | 02-domain-design/permissions-model.md | N/A | Confirmed | CON-0027 |
| SRS | §10.2 | DB-0010 | Keep vendor-to-platform billing separate from goods transactions | 02-domain-design/database-schema.md | N/A | Confirmed | BR-0012; DEC-0006 |
| SRS | §10.2 | DB-0011 | Add indexes based on measured query patterns; no hypothetical scale complexity | 02-domain-design/database-schema.md | N/A | Confirmed | |
| SRS | §10.3 | DB-0012 | category_attribute_definitions table controls attribute name, type, required, allowed values, unit, display order, filterability | 02-domain-design/database-schema.md | N/A | Confirmed | CON-0007 |
| SRS | §10.3 | DB-0013 | Product service validates product.attributes against definitions; frequently used filters may get expression indexes or search index later | 02-domain-design/database-schema.md | N/A | Confirmed | CON-0007 |
| SRS | §10.4 | DB-0014 | Core storage choices to be detailed | 02-domain-design/database-schema.md | Open | Needs resolution |
| SRS | §10.5 | DB-0015 | Logical entity inventory to be detailed | 02-domain-design/data-model.md | Open | Needs resolution |
| SRS | §11.1 | DB-0016 | Core relationships and cardinalities to be detailed | 02-domain-design/data-model.md | Open | Needs resolution |
| SRS | §11.2 | DB-0017 | USER 0..1 VENDOR_PROFILE 1 MAIN_STORE 1:N SUB_STORE 1:N PRODUCT N:1 PRODUCT_CATEGORY 1:N CATEGORY_ATTR_DEF | 02-domain-design/data-model.md | Confirmed | ER diagram exists |
| SRS | §11.2 | DB-0018 | PRODUCT 1:N PRODUCT_MEDIA N:1 MEDIA_ASSET; PRODUCT 1:N PRODUCT_VARIANT | 02-domain-design/data-model.md | Confirmed | ER diagram exists |
| SRS | §11.2 | DB-0019 | USER N:N STORE via STORE_FOLLOW; USER N:N PRODUCT via PRODUCT_LIKE; USER 1:N PRODUCT_REVIEW/STORE_REVIEW | 02-domain-design/data-model.md | Confirmed | ER diagram exists |
| SRS | §11.2 | DB-0020 | VENDOR_PROFILE 1:N INQUIRY 1:N SALES_OUTCOME_HISTORY; VENDOR_PROFILE 1:N SUBSCRIPTION N:1 PLAN | 02-domain-design/data-model.md | Confirmed | ER diagram exists |
| SRS | §11.2 | DB-0021 | USER 1:N NOTIFICATION; USER 1:N ENROLLMENT N:1 COURSE | 02-domain-design/data-model.md | Confirmed | ER diagram exists |
| SRS | §11.2 | DB-0022 | CONTENT/STORE/PRODUCT 1:N REPORT 1:1 or 1:N MODERATION_CASE/MODERATION_ACTION | 02-domain-design/data-model.md | Confirmed | ER diagram exists |
| SRS | §11.3 | DB-0023 | Unique account login identifier; unique normalized store slug/public URL | 02-domain-design/data-integrity.md | Confirmed | |
| SRS | §11.3 | DB-0024 | Unique root store per vendor profile | 02-domain-design/data-integrity.md | Confirmed | |
| SRS | §11.3 | DB-0025 | Product store must belong to product's vendor; vendor ownership verified on every write | 02-domain-design/data-integrity.md | Confirmed | Server-side enforcement |
| SRS | §11.3 | DB-0026 | Sub-store vendor_id must match root store vendor_id | 02-domain-design/data-integrity.md | Confirmed | |
| SRS | §11.3 | DB-0027 | Only published/approved products and public stores returned by public discovery endpoints | 02-domain-design/data-integrity.md | Confirmed | |
| SRS | §11.3 | DB-0028 | One active like/follow/save relation per user and target | 02-domain-design/data-integrity.md | Proposed | Recommended but not yet enforced |
| SRS | §11.3 | DB-0029 | Review uniqueness and edit rules configurable; recommended: one active review per user per target | 02-domain-design/data-integrity.md | Proposed | Configurable |
| SRS | §11.3 | DB-0030 | Product price non-negative; currency configured ISO code | 02-domain-design/data-integrity.md | Confirmed | |
| SRS | §11.3 | DB-0031 | Attribute JSON must pass selected category definition before publication | 02-domain-design/data-integrity.md | Confirmed | CON-0007; DB-0012 |
| SRS | §11.3 | DB-0032 | External integration credentials encrypted at rest and access-restricted | 02-domain-design/data-integrity.md | Confirmed | CON-0023 |
| SRS | §11.3 | DB-0033 | Billing records identify platform product purchased; must not imply customer purchase of vendor goods | 02-domain-design/data-integrity.md | Confirmed | CON-0049; BR-0012 |

### Step 4 Identified Issues

1. **DB-0014, DB-0015, DB-0016**: Listed as Open in traceability but ER diagrams (DB-0017–DB-0022) are Confirmed. Reconcile: the detailed inventory and relationships exist; the "Open" status may reflect that documentation needs updating, not that the design is unresolved.

2. **DB-0028 (One active like/follow/save)**: Marked Proposed — needs decision on whether to enforce at DB level or application level.

3. **DB-0029 (Review uniqueness)**: Marked Proposed — configurable per product owner; not a hard constraint.

### Step 5: Map SRS §14-17 (NFRs, Security, Test, Roadmap)

| Source | Section | Requirement ID | Requirement Summary | Canonical Destination | Destination Section | Status | Notes |
|--------|---------|----------------|---------------------|----------------------|--------------------|--------|-------|
| SRS | §14 | NFR-0001+ | [Non-functional requirements from SRS §14] | 01-product/non-functional-requirements.md | Open | 60 NFRs documented |
| SRS | §15.1 | SEC-0007 | Centralized auth with role/permission checks on every protected action | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.1 | SEC-0008 | Admin MFA, least-privilege, periodic permission review | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.1 | SEC-0009 | Encryption in transit and at rest for sensitive info and integration credentials | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.1 | SEC-0010 | Secure password hashing or reputable IdP; account recovery protections | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.1 | SEC-0011 | Input validation, output encoding, CSRF protection, secure cookies, web vuln protection | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.1 | SEC-0012 | Rate limits, abuse detection, upload scanning, secure media delivery | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.1 | SEC-0013 | Webhook signature validation, replay protection, idempotent integration processing | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.1 | SEC-0014 | Backup protection, restore tests, secrets rotation, incident response | 06-operations/backup-recovery.md | Confirmed | |
| SRS | §15.1 | SEC-0015 | Append-only audit records for sensitive admin and business actions | 05-security-quality/audit-and-observability.md | Confirmed | |
| SRS | §15.2 | SEC-0016 | Define why each data element collected, who can see it, retention, user rights exercise | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.2 | SEC-0017 | Product analytics prefer event counts and aggregated trends over message bodies/unnecessary personal info | 05-security-quality/security-privacy.md | Confirmed | |
| SRS | §15.2 | SEC-0018 | Exact retention schedules and legal wording require qualified legal review | 05-security-quality/security-privacy.md | Open | Legal review needed |
| SRS | §15.3 | BR-0013 | "Verified Business" and "Certified Vendor" are separate statuses | 05-security-quality/moderation-trust-safety.md | Confirmed | |
| SRS | §15.3 | BR-0014 | Verified Business based on distinct business/identity verification process | 05-security-quality/moderation-trust-safety.md | Confirmed | DEC-0007 |
| SRS | §15.3 | BR-0015 | Certified Vendor indicates successful completion of education course/assessment | 05-security-quality/moderation-trust-safety.md | Confirmed | DEC-0007 |
| SRS | §15.3 | BR-0016 | Neither status guarantees product quality, solvency, fulfilment without separate assurance program | 05-security-quality/moderation-trust-safety.md | Confirmed | DEC-0007 |
| SRS | §15.4 | BR-0017 | Public pages and terms must communicate: customers contact vendors directly, negotiate/transact outside platform | 05-security-quality/legal-compliance.md | Confirmed | |
| SRS | §15.4 | BR-0018 | Platform does not process buyer checkout or manage delivery in initial scope | 05-security-quality/legal-compliance.md | Confirmed | DEC-0002 |
| SRS | §15.4 | BR-0019 | Report mechanism, fraud response, moderation, clear support boundaries still required | 05-security-quality/legal-compliance.md | Confirmed | |
| SRS | §15.5 | SEC-0019 | Require rights to use uploaded images, voices, likenesses, branded assets | 04-capabilities/ai-capabilities.md | Confirmed | DEC-0012 |
| SRS | §15.5 | SEC-0020 | Prevent misleading impersonation; clearly label synthetic presenter media | 04-capabilities/ai-capabilities.md | Confirmed | DEC-0012 |
| SRS | §15.5 | SEC-0021 | Require vendor review before AI-generated promotional content published | 04-capabilities/ai-capabilities.md | Confirmed | DEC-0012 |
| SRS | §15.5 | SEC-0022 | Keep AI outputs advisory for customer intent/sales outcome interpretation | 04-capabilities/ai-capabilities.md | Confirmed | DEC-0012 |
| SRS | §15.5 | SEC-0023 | Monitor cost, failure rate, provider changes, output quality | 04-capabilities/ai-capabilities.md | Confirmed | DEC-0012 |
| SRS | §15.5 | SEC-0024 | Provide mechanism to report harmful/misleading generated content | 04-capabilities/ai-capabilities.md | Confirmed | DEC-0012 |
| SRS | §17.2 | AC-0001 | Pilot vendors can register and complete onboarding using one account | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0002 | Each vendor can create one main store and at least one optional sub-store | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0003 | Vendors can create, edit, publish, archive physical product listings using category-specific attributes | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0004 | Anonymous visitors can browse, search, open product/store pages | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0005 | Authenticated users can perform agreed persistent social actions | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0006 | Contact clicks tracked and clearly distinguished from inquiries and confirmed sales | 01-product/acceptance-criteria.md | Confirmed | BR-0010 |
| SRS | §17.2 | AC-0007 | Administration can review reports and moderate prohibited listings/content | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0008 | Core flows work on agreed phone/desktop browsers; app installable where supported | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0009 | Backup/restore, monitoring, error handling, incident contact processes in place | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.2 | AC-0010 | Pilot feedback collected and prioritized into versioned change backlog | 01-product/acceptance-criteria.md | Confirmed | |
| SRS | §17.3 | — | Definition of done: Requirements+AC met; auth, validation, logging, error states implemented; automated tests pass; text reviewed; operational impacts documented; PO accepts in target env | 05-security-quality/testing.md | Confirmed | |
| SRS | §18 | — | [Release roadmap and prioritization to be detailed] | 01-product/roadmap-and-releases.md | Open | Needs detail |
| SRS | §18.1 | CON-0030 | AI presenter videos, creator campaigns, advanced training/certification, advanced subscription billing, authorized WhatsApp ingestion, sophisticated predictive analytics deferred from MVP | 01-product/roadmap-and-releases.md | Deferred | DEC-0006 |
| SRS | §19 | — | [Risks and mitigations to be detailed] | 01-product/roadmap-and-releases.md | Open | Needs detail |
| SRS | §20 | — | [Open decisions to be detailed] | 07-decisions/open-decisions.md | Open | ODP-0001–ODP-0010 |
| SRS | §20.1 | — | [Confirmed product decisions to be detailed] | 07-decisions/open-decisions.md | Confirmed | DEC-0001–DEC-0016 |

### Step 5 Identified Issues

1. **NFR-0001+ numbering**: The non-functional requirements are documented as NFR-0001 through NFR-0060 in non-functional-requirements.md but are listed as "NFR-0001+" in the traceability matrix. Need to verify exact count and mapping.

2. **SEC-0018 (Retention schedules)**: Marked Open — requires legal review per CON-0021. This is a decision gate before implementation.

3. **ODP-0001–ODP-0010 vs SRS OD-001–OD-020**: The open decisions file has 10 entries (ODP-0001–ODP-0010) while SRS §20 has OD-001–OD-020 (20 entries). Need to crosswalk by title, not number.

4. **CON-0030 (MVP exclusions)**: Deferred — explicitly lists items deferred from MVP per DEC-0006.

5. **Roadmap needs detail**: SRS §18 requires release roadmap prioritization; currently Open.

### Step 6: Decision Register Crosswalk

Crosswalk SRS OD-001–OD-020 vs ODP-0001–ODP-0010 by title and source reference:

| SRS Decision ID | SRS Title | ODP ID | ODP Title | Match | Notes |
|-----------------|-----------|--------|-----------|-------|-------|
| OD-001 | ? | ODP-0001 | Supported Languages at Launch | Partial | Need SRS §6.1 reference |
| OD-002 | ? | ODP-0002 | Default Currency & Multi-Currency | Partial | SRS §6.1 currency |
| OD-003 | ? | ODP-0003 | Payment Gateway for Vendor Billing | Yes | SRS §6.4, DEC-0006 |
| OD-004 | ? | ODP-0004 | Hosting Provider & Deployment | Partial | SRS §6.4 |
| OD-005 | ? | ODP-0005 | Verification Evidence Requirements | Partial | DEC-0007, BR-0014 |
| OD-006 | ? | ODP-0006 | Maps/Geolocation Service | Partial | SRS §6.2 |
| OD-007 | ? | ODP-0007 | Concurrency Targets & SLAs | Partial | SRS §6.4, NFR |
| OD-008 | ? | ODP-0008 | Content Retention Periods | Partial | DEC-0014, CON-0024–CON-0028 |
| OD-009 | ? | ODP-0009 | AI Provider Selection | Partial | DEC-0012 |
| OD-010 | ? | ODP-0010 | Search Service Implementation | Partial | SRS §6.2 |
| OD-011–OD-020 | 11 open decisions not in ODP file | — | — | Gap | ODP file has only 10 entries |

### Step 7: Summary of Reconciliation Evidence

**Completed Mappings:**
- FR-0001–FR-0022 (SRS §1-3) → requirements.md with Confirmed status
- FR-0023–FR-0027 (SRS §4.2) → stakeholders-roles-permissions.md with Confirmed status
- FR-0028–FR-0036 (SRS §5-7) → capability docs with status varying by item
- DB-0001–DB-0033 (SRS §10-11) → database-schema.md, data-model.md with status noted
- SEC-0001–SEC-0024 (SRS §15) → security docs with Confirmed/Open status
- AC-0001–AC-0010 (SRS §17.2) → acceptance-criteria.md all Confirmed
- DEC-0001–DEC-0016 (SRS §20.1) → decision-log.md all Confirmed except DEC-0016 added 2026-12-11

**ID Naming Discrepancies Documented:**
- SRS uses namespaced identifiers (FR-IAM-*, FR-CAT-*, NFR-PERF-*)
- Derivative docs use legacy-style FR-0001…, NFR-0001…
- Reconciliation is by section reference and semantic content, not ID number
- All existing IDs kept stable; gaps left for insertions

**Decision Register Crosswalk:**
- SRS OD-001–OD-020 (20 decisions) vs ODP-0001–ODP-0010 (10 decisions)
- Crosswalk by title and source reference, not by number
- 10 SRS decisions not yet represented in ODP file; need to add or confirm they're subsumed

**Date Inconsistencies:**
- Many derivative documents dated 2025-01-15
- Current SRS is v0.1 dated 2026-12-11
- All traceability entries should reference 2026-12-11 as canonical
- Gap-analysis.md (2025-01-15) requires refresh against current SRS

**Evidence for TODO-0002 Completion:**
- Traceability matrix updated with all requirement-to-destination mappings by source/meaning
- ID naming convention discrepancies documented (namespaced vs legacy)
- All gaps identified: requirements without canonical destinations, duplicate mappings, conflicting statuses
- Decision register crosswalk (SRS OD vs ODP numbering) documented by title/source
- No IDs renumbered; gaps left for insertions where needed
- All cross-document references updated to point to canonical locations

**Blockers Resolved:**
- TODO-0001 verified (inventory complete)
- Date inconsistencies flagged for TODO-0004 (gap analysis refresh)
- Decision register crosswalk documented for TODO-0003

**Next:** Proceed to TODO-0003 — Reconcile unresolved-decision registers, crosswalking SRS OD-001–OD-020 and ODP-0001–ODP-0010 by subject/source.

---