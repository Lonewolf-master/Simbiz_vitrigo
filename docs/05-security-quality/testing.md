# Testing Strategy

## Status and implementation boundary

**Draft delivery strategy.** Automated test files and CI workflows support the current prototype; their existence is not evidence that current changes, release acceptance, security, accessibility, performance, privacy, or operational recovery have passed. Per the current delivery instruction, execution of the full verification campaign is deferred until the intended system implementation is complete. Do not report a pass or close a verification-dependent TODO without recorded evidence.

The product is still a prototype. Authentication, vendor write workflows, moderation administration, persistent social actions, production integrations, and production operations are not yet connected; tests must not simulate these as delivered capabilities.

## Existing automated test surfaces

- Frontend Node test files cover API-error mapping, category filtering, language behavior, price ranges, public-link boundaries, PWA assets, and responsive-layout contracts.
- Backend Node test files cover API/gateway behavior, request correlation, validation and error mapping, OpenAPI/Swagger, migrations and seed behavior, database constraints, catalogue categories/products/stores, variants/media, sorting, filtering, pagination, configuration, and observability utilities.
- CI defines clean-install, frontend build, backend tests, migration/static checks, and dependency-audit workflows. A configured workflow is not a passing run; retain the run URL/commit and outcome as evidence when verification is authorized.

These are coverage inventories, not statements that every suite was executed successfully on the current revision.

## Required verification levels

For each approved TODO, map positive, negative, boundary, privacy, accessibility, failure/retry, and regression cases to stable source identifiers (`FR`, `NFR`, `BR`, `CON`, `AC`, `US`, and relevant `API`, `DB`, `SEC`, `OPS`). Build the campaign progressively:

1. **Static and unit:** validators, state/rule functions, localization, accessible semantics, URL construction, and safe logging/configuration helpers.
2. **Database and migration integration:** clean upgrade, repeatable runner behavior, schema/constraint enforcement, transactional rollback/forward recovery, representative seeds, and data-retention/deletion behavior. Use isolated disposable PostgreSQL fixtures; PGlite/unit coverage does not replace production PostgreSQL rehearsal.
3. **API integration:** implemented route contracts, request/error headers and bodies, pagination/filter boundaries, no-store behavior, public/private projection, authorization and ownership when implemented, and failure mapping.
4. **Frontend end-to-end:** real user flows through the frontend preview for public discovery and, once implemented, customer, vendor, support, and moderation journeys. A backend-only test is not frontend acceptance; do not invent a UI flow for it.
5. **Security and privacy:** authentication/session safety, authorization/IDOR, CSRF, rate limiting, upload/content handling, secrets and dependency exposure, log redaction, consent, deletion, retention, and tenant isolation as relevant to delivered features.
6. **Accessibility and responsive behavior:** keyboard-only and assistive-technology review, focus management, error/status announcements, contrast/zoom/reflow, reduced motion, and supported viewports. WCAG 2.1 AA appears as a proposed target in current requirements; do not claim conformance until its authority confirms the target and a documented audit passes.
7. **PWA/offline/browser:** install/update lifecycle, controlled caching and API bypass, offline/read-only behavior, recovery on reconnection, and the confirmed browser support matrix (including the stated Chrome/Edge/Firefox scope). Do not imply unsupported iOS installation behavior.
8. **Performance and capacity:** measure only against approved workload, dataset, environment, and quantitative thresholds. Proposed concurrency/latency targets remain proposals until approval; do not convert them into an SLA.
9. **Operational/release:** clean-environment deployment, migration sequencing, backup/restore including media, rollback/forward recovery, monitoring/alerts, incident response, and release checklist in a production-like environment.

## Test data and safety

- Use synthetic identities, vendors, products, messages, and media fixtures with unmistakable demo labels; never expose real vendor or customer data in a public seed.
- Keep fixtures deterministic and isolated. Tests must not depend on external provider accounts or send real messages/payments.
- Do not store secrets in fixtures, snapshots, logs, or test output. Assert that public responses and errors omit private fields and raw internal exception details.
- Verify that aggregate metrics and analytics do not gain identifiers or query/message content without an approved privacy review.

## Acceptance and evidence boundary

Automated checks are supporting evidence and do not replace designated acceptance. User-facing behavior is reviewed through the frontend preview; API documentation behavior through the same-origin Swagger UI where appropriate; documentation-only work through the document viewer. Backend-only and infrastructure-only items need an explicitly approved, task-appropriate review method rather than a fabricated frontend result.

For each executed check, record the source commit, environment/configuration, command or review method, result, artifacts, known limitations, and reviewer/date. Keep failures and unverified infrastructure visible. Do not mark a task fully complete until its approved acceptance and all applicable test/security/operations evidence are recorded.

## Traceability

SRS §17; `AC-*`, `NFR-*`; TODO-0015, TODO-0085–0093, TODO-0112.
