# Simbiz Vitrigo

A discovery-first platform for local physical goods. The repository contains the project specification and the first database-backed product discovery slice.

## Applications and services

- `frontend/` — Vite + React responsive web/PWA app. Browser requests use relative `/api/v1` paths.
- `backend/` — Node.js + Express modular monolith behind the `/api/v1` gateway (`/api` compatibility alias), organized by MVC layers (domain models, controllers, routes, JSON views), with versioned SQL migrations, development-only demo seed, and backend-only Cloudinary configuration.
- `db` — PostgreSQL 16 service in `docker-compose.yml`.
- `docs/` — product and engineering specification. The SRS is `Local_Goods_Platform_SRS_v0.1.docx` at the repository root.

## Run locally with npm

For local development, run the frontend and modular-monolith API directly on the host. PostgreSQL may run in the project-only Docker database container, while the frontend and API use npm. The backend validates its port, database URL, pool size, and Cloudinary credential grouping at startup.

```sh
cp backend/.env.example backend/.env
# Set DATABASE_URL in backend/.env to a PostgreSQL instance on localhost.
npm install
npm run db:migrate
npm run db:seed
npm run dev
```

Open `http://localhost:5174`. Vite proxies relative `/api` requests to the Express backend on port `4001`; the frontend uses the versioned `/api/v1` path. The interactive backend contract is available at `http://localhost:5174/api/docs/`.

## Deploy with Docker Compose

Docker Compose is intended for server/deployment environments, not the normal local development workflow. Copy the examples to deployment environment files, then start the stack:

```sh
cp .env.example .env
cp backend/.env.example backend/.env
docker compose up --build
```

Open `http://localhost:5173`. Compose waits for PostgreSQL, applies pending migrations, seeds synthetic catalogue data, starts the API, then serves the frontend. The demo seed is development-only; seeded demo accounts cannot sign in. Keep the local `.env` files out of Git and replace placeholder credentials before connecting any real external account. Cloudinary settings are optional for browse-only work; the signed upload workflow has not been built yet.

To stop the stack while retaining database contents, use `docker compose down`. **Do not use `docker compose down -v` unless you intend to delete the local database volume and all seeded/local data.**

## Developer commands

Use Node.js 22 or newer with npm. The root workspace owns orchestration scripts; `frontend/` owns the Vite/React client and `backend/` owns the Express API, migrations, seed, and tests. `package-lock.json` is the install source of truth; use `npm ci` for clean or CI installs and `npm install` only when intentionally changing dependencies.

```sh
npm ci
npm test            # frontend PWA/price-filter tests and backend route/database tests
npm run build       # production-build the frontend
npm run db:migrate  # apply versioned SQL migrations; requires PostgreSQL
npm run db:seed     # idempotent synthetic seed; requires development DB and ALLOW_DEMO_SEED=true
npm run start:api   # run Express API; requires PostgreSQL and backend/.env
npm run audit        # fail on high-severity dependency advisories
```

For local host development, set `DATABASE_URL` in `backend/.env` to use `localhost` rather than the Compose hostname `db` (the project PostgreSQL container publishes port `5432`). Vite serves port `5174` and proxies `/api` to port `4001`; Docker Compose overrides these with its deployment ports and backend service target.

The gateway's interactive API reference is available at `http://localhost:5174/api/docs/`; its machine-readable OpenAPI document is at `/api/openapi.json` (also available at `/api/v1/openapi.json`). The contract intentionally includes only implemented operations: health, categories, public product/store list/search, and product detail. Planned auth, write, social, review, and media-upload routes are not advertised.

## Current implementation boundary

The database-backed slice migrates and seeds eight clearly synthetic products, categories, demo users, vendor profiles, and stores into PostgreSQL. Migration 0002 adds pilot/core persistence tables for product variants and media metadata, follows, saved products, likes, and moderated reviews. Public catalogue browse/search/category/price/availability/attribute and store-search APIs read the database through the Express gateway. The frontend also contains a vendor-portal interface preview for sign-in/create-account, storefront, product-draft, media-library, inquiry, analytics, feedback, verification, settings, and help areas. It is not connected to vendor APIs: account credentials are not submitted, storefront/product edits are session-only, public catalogue samples are read-only and not vendor-owned, and inquiry, analytics, verification intake, and support services are unavailable. The demo account records are disabled for authentication; real sign-in, vendor onboarding, persistent likes/saves API behavior, product/media CRUD, and signed Cloudinary upload routes are not implemented. Sample image links remain external references and are not uploaded to Cloudinary by the seed. No real vendor or inventory claims are made. The app does not implement checkout, buyer payments, platform-managed orders, delivery, or service listings. XAF sample values remain illustrative; currency policy is still open.
