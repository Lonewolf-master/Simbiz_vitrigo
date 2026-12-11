# Configuration

## Status

**Draft operational guidance.** Runtime validation and local environment examples are implemented; production values, hosting, retention, and commercial parameters remain open.

## Current configuration

- Local API defaults to port `4001`; the frontend defaults to port `5174` and proxies relative `/api` requests.
- `DATABASE_URL`, `PORT`, pool settings, and optional Cloudinary credentials are environment configuration.
- `.env.example` files are committed; real passwords, tokens, signing keys, and provider credentials are not.
- Local PostgreSQL may run in the dedicated Docker container; Docker Compose is reserved for deployment topology.

## Change controls

Configuration changes require review for secret exposure, safe defaults, compatibility, migration sequencing, feature-flag scope, and rollback. Unresolved currency, limits, plans, retention, hosting, and provider choices remain configurable and are not silently hard-coded.

## Traceability

SRS §§6, 10.4, 16; `DEC-0006`; TODO-0013, TODO-0046, TODO-0081, TODO-0114.
