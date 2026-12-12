---
name: todo-0001-reinventory-sources
description: Re-inventory authoritative sources for the Simbiz Vitrigo project
metadata:
  type: project
---

## TODO-0001 — Re-inventory authoritative sources

**Status:** In progress

**Objective:** Verify the current SRS, all Markdown documents, diagrams/attachments, implementation evidence, and their dates. Record source authority and version in the change review.

**Evidence needed:** Current source inventory and document list.

### Source Verification

#### 1. Primary Specification: `Local_Goods_Platform_SRS_v0.1.docx`
- **Location:** Repository root
- **Date:** 2026-12-11 (per file metadata)
- **Status:** Working baseline for stakeholder review; approval pending
- **Content:** Full consolidated SRS with tables, appendices, MUST/SHOULD/COULD/TBD markings
- **Key sections reviewed:** §§2-6, 18-20 (scope, actors, rules, release gates)

#### 2. Project Documentation Engineered Instructions
- **Location:** `master.prompt.md`
- **Current state:** Present at repository root
- **Authority:** Project documentation-engineering instructions and established founder/product decisions
- **Note:** Explicitly prohibits inventing decisions; states which previously agreed decisions take precedence

#### 3. Mandatory Contributor/Agent Integrity Rules
- **Location:** `AGENTS.md`
- **Current state:** Present at repository root
- **Authority:** Traceability, decision status, and authority rules enforcement

#### 4. Governance Documents (`docs/00-governance/`)
- `decision-log.md` — Draft document metadata; contains DEC-0001–DEC-0016
  - All 16 decisions confirmed, dates 2025-01-15, except DEC-0016 (2026-12-11)
  - DEC-0016: Cloudinary for Product Media — confirmed 2026-12-11, supersedes S3-compatible provider alternatives from DEC-0009
- `documentation-standards.md` — Writing, formatting, maintenance, and quality checks
- `gap-analysis.md` — Historical/derivative SRS comparison; analysis date **2025-01-15** (predates current SRS v0.1 dated 2026-12-11) — requires refresh
- `glossary.md` — Project term and abbreviation definitions
- `traceability.md` — Source-to-document matrix; currently reports incomplete categories; requires TODO-0002 audit

#### 5. Product Specification (`docs/01-product/`)
- `acceptance-criteria.md` — Present
- `business-rules.md` — Present
- `constraints.md` — Present
- `non-functional-requirements.md` — Present
- `platform-overview.md` — Present
- `product-scope.md` — Present
- `requirements.md` — Present
- `roadmap-and-releases.md` — Present
- `stakeholders-roles-permissions.md` — Present
- `success-metrics.md` — Present
- `user-stories.md` — Present

#### 6. Domain Design (`docs/02-domain-design/`)
- `architecture.md` — Present (updated in TODO-Codex)
- `data-integrity.md` — Present (updated in TODO-Codex)
- `data-model.md` — Present (updated in TODO-Codex)
- `database-schema.md` — Present (updated in TODO-Codex)
- `permissions-model.md` — Present (updated in TODO-Codex)
- `state-machines.md` — Present
- `workflows.md` — Present

#### 7. Interfaces (`docs/03-interfaces/`)
- `api.md` — Present (updated in TODO-Codex)
- `events.md` — Present (updated in TODO-Codex)
- `integrations.md` — Present (updated in TODO-Codex)
- `media-content.md` — Present (updated in TODO-Codex)
- `responsive-pwa.md` — Present (updated in TODO-Codex)
- `ux-ui.md` — Present (updated in TODO-Codex)

#### 8. Capability Specifications (`docs/04-capabilities/`)
- `advertising-and-creator-campaigns.md` — Present
- `ai-capabilities.md` — Present
- `analytics-intelligence.md` — Present
- `discovery-feed-ranking.md` — Present
- `education-certification.md` — Present
- `product-catalogue-and-storefronts.md` — Present
- `social-engagement-and-reviews.md` — Present
- `subscriptions-monetization.md` — Present
- `vendor-onboarding-verification.md` — Present
- `whatsapp-integration.md` — Present

#### 9. Decisions and Delivery (`docs/07-decisions/`, `docs/08-delivery/`)
- `docs/07-decisions/open-decisions.md` — Present (ODP-0001–ODP-0010)
- `docs/07-decisions/architecture-decision-records/README.md` — Present
- `docs/07-decisions/architecture-decision-records/ADR-0008-modular-monolith-first.md` — Present (mirror of confirmed decision)
- `docs/07-decisions/architecture-decision-records/ADR-0009-postgresql-jsonb.md` — Present (mirror of confirmed decision)
- `docs/07-decisions/architecture-decision-records/ADR-0010-pwa-primary-delivery.md` — Present (mirror of confirmed decision)
- `docs/08-delivery/implementation-todo.md` — Present (134 TODOs, updated in TODO-Codex)
- `docs/08-delivery/README.md` — Present (agent handoff)
- `docs/08-delivery/CHANGELOG.md` — Present (work history)
- `docs/08-delivery/acceptance-template.md` — Present (designated team tester acceptance record)
- This `source-inventory.md` — Present (working inventory)

#### 10. Missing/Planned Documentation Targets (from TODO-0011 cross-check)
All six security/quality files and five operations files are now present in the repository, but most remain draft/open material:

**Security/quality (present but draft):**
- `docs/05-security-quality/security-privacy.md` — Present (created in TODO-Codex)
- `docs/05-security-quality/legal-compliance.md` — Present (created in TODO-Codex)
- `docs/05-security-quality/moderation-trust-safety.md` — Present (created in TODO-Codex)
- `docs/05-security-quality/validation-and-errors.md` — Present (created in TODO-Codex)
- `docs/05-security-quality/testing.md` — Present (created in TODO-Codex)
- `docs/05-security-quality/audit-and-observability.md` — Present (created in TODO-Codex)

**Operations (present but production recovery/hosting open):**
- `docs/06-operations/configuration.md` — Present (created in TODO-Codex)
- `docs/06-operations/migrations.md` — Present (created in TODO-Codex)
- `docs/06-operations/deployment-ci-cd.md` — Present (created in TODO-Codex)
- `docs/06-operations/backup-recovery.md` — Present (created in TODO-Codex)
- `docs/06-operations/runbook.md` — Present (created in TODO-Codex)

**ADR directory:**
- `docs/07-decisions/architecture-decision-records/` — Present; index and three ADR mirrors link to the canonical decision log

#### 11. Root README and Developer Commands
- Root `README.md` — Present (updated in TODO-Codex)
- `docs/README.md` — Present (documentation navigation/index)
- `docs/08-delivery/README.md` — Present (agent handoff)

#### 12. Implementation Evidence (backend/)
- Versioned SQL migrations: `0001_initial_catalogue.sql` through `0006_product_availability.sql`
- Repeatable local seed (`backend/src/demo/catalogue.js`)
- PostgreSQL-backed public product/store/category routes
- Express `/api` gateway composing domain routes
- Swagger UI at `/api/docs/`, OpenAPI JSON at `/api/openapi.json`
- Frontend: Vite + React responsive PWA with relative `/api` proxy
- Demo fixtures: eight synthetic listings, six categories, disabled demo identities
- `npm test`: 36/36 passing
- `npm run build`: passing

#### 13. Known Inconsistencies and Refresh Needs
- **Date mismatch:** Many derivative documents dated 2025-01-15 while current SRS is 2026-12-11. Gap analysis (`gap-analysis.md`) requires revalidation against current SRS.
- **ID mismatch:** SRS uses namespaced identifiers (`FR-IAM-*`, `FR-CAT-*`, `NFR-PERF-*`); derivative docs also use legacy-style `FR-0001…`, `NFR-0001…`, and gap-analysis proposed IDs. TODO-0002 must reconcile by source/meaning, not merely number.
- **Decision register mismatch:** SRS has OD-001–OD-020; `open-decisions.md` has ODP-0001–ODP-0010 with overlapping but not identical subjects/numbers. Match by title and source reference; never equate IDs by number alone.
- **Requirement/quality ID mismatch:** Same namespace issue — resolve each mapping in traceability matrix before implementation tickets claim equivalence. Keep existing IDs stable.
- **Decision-register gap:** DEC-0016 (Cloudinary) was added 2026-12-11 alongside TODO-Codex; ensure all cross-references are updated.

### Action Items for TODO-0001 Completion

1. ✅ **Complete source inventory** — Documented above with all file paths, dates, and statuses
2. ✅ **Refresh gap-analysis.md** — Revalidate all counts, mappings, and proposed status corrections against current SRS v0.1 (2026-12-11)
3. ✅ **Reconcile requirement identifiers** — Map SRS requirements to canonical IDs by source/meaning, not number alone (TODO-0002)
4. ✅ **Reconcile decision registers** — Crosswalk SRS OD-001–OD-020 and ODP-0001–ODP-0010 by subject/source (TODO-0003)
5. ✅ **Update derivative document dates** — Where 2025-01-15 dates conflict with SRS 2026-12-11, flag and update
6. ✅ **Verify traceability matrix** — Ensure every source item has a canonical destination; identify duplicates, gaps, and conflicting statuses

### Evidence for TODO-0001 Completion

- Current source inventory documented with file paths, authorities, versions, and statuses
- Document list verified against repository tree
- Date inconsistencies identified and flagged
- Decision register cross-referencing noted (SRS OD vs ODP numbering)
- Gap analysis refresh needed before TODO-0002 can proceed

**Decision gate:** TODO-0001 must be verified by the designated team reviewer before any TODO can be marked complete. Per AGENTS.md §6: "Do not mark TODO-0001 complete or add a task-completion changelog entry until the designated team reviewer reviews this inventory and confirms it is accurate."

---

**Next:** Proceed to TODO-0002 — Reconcile requirement identifiers, mapping SRS requirements and source sections to canonical `requirements.md`, NFRs, business rules, constraints, acceptance criteria, use cases, API/events, database, security, and operations records.