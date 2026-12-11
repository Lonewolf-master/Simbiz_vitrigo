# Security and Privacy

## Status

**Draft implementation baseline.** The anonymous catalogue slice is implemented; identity, authorization, consent, retention, deletion, and production security review remain open under their linked TODOs and decisions.

## Current controls

- Browser requests use same-origin relative `/api` paths; secrets are server-side environment configuration.
- Runtime configuration validates ports, database settings, and partial Cloudinary credentials.
- API errors redact database/provider details and include a request ID for support correlation.
- Demo users cannot sign in and seeded records are synthetic.
- Public catalogue responses contain published product/store data only; no private messages, account records, or checkout data are exposed.

## Required before authenticated pilot

Identity and authorization must define least privilege, vendor/store ownership, admin separation, session/token protection, account recovery, rate limits, audit events, consent, data access/correction/export/deletion, retention, and breach response. These are not inferred from the mockups or current demo behavior.

## Traceability

SRS §§13–15; `NFR-SEC-*`, `NFR-PRIV-*`, `SEC-*`; TODO-0009, TODO-0013, TODO-0018–0020, TODO-0028–0034, TODO-0071, TODO-0078, TODO-0089, TODO-0108.
