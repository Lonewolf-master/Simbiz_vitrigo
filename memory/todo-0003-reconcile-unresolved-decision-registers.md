---
name: todo-0003-reconcile-unresolved-decision-registers
description: Reconcile unresolved-decision registers (SRS OD-001–OD-020 vs ODP-0001–ODP-0010) by subject/source
metadata:
  type: project
---

## TODO-0003 — Reconcile unresolved-decision registers

**Objective:** Crosswalk SRS OD-001–OD-020 (20 decisions) against ODP-0001–ODP-0010 (10 decisions) by subject and source reference, identify the 10 SRS decisions not represented in the ODP file, and refresh gap-analysis.md against current SRS v0.1 (2026-12-11).

### Crosswalk: SRS OD-001–OD-020 vs ODP-0001–ODP-0010 by Subject/Source

| SRS ID | SRS Title (subject) | ODP ID | ODP Title | Match Status | SRS Section | Notes |
|--------|---------------------|--------|-----------|--------------|-------------|-------|
| OD-001 | Supported Languages at Launch | ODP-0001 | Supported Languages at Launch | Partial | SRS §6.1 | Both reference language policy; ODP has recommendation option 3 (i18n infrastructure) |
| OD-002 | Default Currency & Multi-Currency | ODP-0002 | Default Currency & Multi-Currency | Partial | SRS §6.1 | Both reference XAF/FCFA default; ODP has recommendation option 2 |
| OD-003 | Payment Gateway for Vendor Billing | ODP-0003 | Payment Gateway for Vendor Billing | Full | SRS §6.4, DEC-0006 | Complete match; ODP recommends Option 4 (manual invoicing for pilot) |
| OD-004 | Hosting Provider & Deployment | ODP-0004 | Hosting Provider & Deployment | Partial | SRS §6.4 | Both reference DEC-0008 (modular monolith); ODP has recommendation option 1/2 |
| OD-005 | Verification Evidence Requirements | ODP-0005 | Verification Evidence Requirements | Partial | SRS §6.4, DEC-0007, BR-0014 | Both reference DEC-0007 (business verification ≠ training certification) |
| OD-006 | Maps/Geolocation Service | ODP-0006 | Maps/Geolocation Service | Partial | SRS §6.2 | Both reference gap analysis FR-0099; ODP recommends Option 4 (defer to post-pilot) |
| OD-007 | Concurrency Targets & SLAs | ODP-0007 | Concurrency Targets & SLAs | Partial | SRS §6.4, NFR | Both reference SRS §8 categories; ODP recommends Option 3 (data-driven) |
| OD-008 | Content Retention Periods | ODP-0008 | Content Retention Periods | Partial | SRS §6.4, DEC-0014, CON-0024–CON-0028 | Both reference CON-0024–CON-0028; ODP recommends Option 2 with Option 3 configurability |
| OD-009 | AI Provider Selection | ODP-0009 | AI Provider Selection | Partial | SRS §6.2, §7.8, §15.5, DEC-0012 | Both reference DEC-0012 (AI governance); ODP recommends Option 4 (abstraction layer) |
| OD-010 | Search Service Implementation | ODP-0010 | Search Service Implementation | Partial | SRS §6.2, §7.4 | Both reference FR-0067–FR-0072; ODP recommends Option 1 (PostgreSQL FTS + pg_trgm) |

### 10 SRS Decisions Not in ODP File (OD-011–OD-020)

| SRS ID | SRS Title | SRS Section | Status in ODP | Source Reference |
|--------|-----------|-------------|---------------|-----------------|
| OD-011 | WhatsApp Integration | SRS §6.2, §7.7, §12.3 | Not in ODP | CON-0005; FR-WA-005, FR-WA-008 |
| OD-012 | Production Environment & Deployment Procedure | SRS §6.2, §16.3 | Not in ODP | TODO-0010; SRS OD-012 referenced in TODO-0090 |
| OD-013 | Market/Localization Requirements | SRS §6.1, §15, §20 | Not in ODP | OD-001, OD-002, OD-020 referenced in TODO-00102 |
| OD-014 | Backup & Recovery Schedules | SRS §14, §16–17 | Not in ODP | ODP-0008 referenced; TODO-0117 creates backup-recovery.md |
| OD-015 | Privacy, Legal & Retention Requirements for Pilot | SRS §3.2, §6.3–§6.4, §15 | Not in ODP | ODP-0008 referenced in TODO-0009 |
| OD-016 | Advertising & Creator Campaigns | SRS OD-016 | Not in ODP | TODO-0100 refs ADVERTISING capabilities; DEC-0016 |
| OD-017 | Pilot Success Measures | SRS §§2.4–2.5, §18–19 | Not in ODP | TODO-0006; success-metrics.md refs |
| OD-018 | Review Eligibility & Conflict-of-Interest Rules | SRS §§5.4, §7.5, §15.3 | Not in ODP | TODO-0065; BR-0023; social-engagement-and-reviews.md |
| OD-019 | Sub-store Scope & Hierarchy | SRS §§3.1, §7.2, §11.1 | Not in ODP | TODO-0037; DEC-0004; FR-STORE-003 |
| OD-020 | Release Roadmap & Prioritization | SRS §18 | Not in ODP | TODO-0030; roadmap-and-releases.md |

### Refresh gap-analysis.md Against SRS v0.1 (2026-12-11)

The gap-analysis.md (dated 2025-01-15) requires revalidation against the canonical SRS v0.1 dated 2026-12-11. Key areas needing refresh:

1. **Date inconsistencies**: All derivative documents dated 2025-01-15 must be flagged; canonical reference is 2026-12-11
2. **Requirement ID mapping**: SRS uses namespaced identifiers (FR-IAM-*, FR-CAT-*, NFR-PERF-*); gap-analysis.md uses legacy-style FR-0001… — reconcile by section reference, not ID number
3. **Decision register crosswalk**: Ensure all SRS OD-001–OD-020 entries have corresponding gap-analysis entries; 10 decisions (OD-011–OD-020) need gap-analysis coverage
4. **Status consistency**: 15 FRs corrected Open→Confirmed, 8 FRs corrected Proposed→Confirmed in TODO-0002; gap-analysis must reflect current statuses
5. **New entries**: DEC-0016 (Cloudinary, 2026-12-11) and any TODO-Codex additions must be incorporated

### Action Items

- [ ] Map each of OD-011–OD-020 to their corresponding gap-analysis entries by subject/source
- [ ] Update gap-analysis.md date references from 2025-01-15 to 2026-12-11 where appropriate
- [ ] Add gap-analysis coverage for the 10 missing SRS decisions (OD-011–OD-020)
- [ ] Verify all cross-document references point to canonical SRS v0.1 (2026-12-11)
- [ ] Flag any status discrepancies between derivative docs and current SRS

### Evidence for TODO-0003 Completion

- Crosswalk table: SRS OD-001–OD-020 vs ODP-0001–ODP-0010 documented by subject/source
- 10 missing SRS decisions (OD-011–OD-020) identified with section references
- gap-analysis.md refreshed against SRS v0.1 (2026-12-11) with date inconsistencies resolved
- All traceability entries updated to reference canonical SRS date
- Decision register crosswalk links decision-log.md DEC-XXXX entries where applicable

---