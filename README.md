# Simbiz Vitrigo

A discovery-first platform for local physical goods. The repository contains the project specification and the first database-backed product discovery slice.

## Applications and services

- `frontend/` — Vite + React responsive web/PWA app. Browser requests use relative `/api` paths.
- `backend/` — Node.js + Express modular monolith behind the `/api` gateway, organized by MVC layers (domain models, controllers, routes, JSON views), with versioned SQL migrations, development-only demo seed, and backend-only Cloudinary configuration.
- `db` — PostgreSQL 16 service in `docker-compose.yml`.
- `docs/` — product and engineering specification. The SRS is `Local_Goods_Platform_SRS_v0.1.docx` at the repository root.

## Run the full local stack with Docker Compose

Copy the examples to local environment files, then start the stack:

```sh
cp .env.example .env
cp backend/.env.example backend/.env
docker compose up --build
```

Open `http://localhost:5173`. Compose waits for PostgreSQL, applies pending migrations, seeds synthetic catalogue data, starts the API, then serves the frontend. The demo seed is development-only; seeded demo accounts cannot sign in. Keep the local `.env` files out of Git and replace placeholder credentials before connecting any real external account. Cloudinary settings are optional for browse-only work; the signed upload workflow has not been built yet.

To stop the stack while retaining database contents, use `docker compose down`. **Do not use `docker compose down -v` unless you intend to delete the local database volume and all seeded/local data.**

## Developer commands

```sh
npm install
npm test            # frontend price-filter unit tests and backend route/database tests
npm run build       # production-build the frontend
npm run db:migrate  # apply versioned SQL migrations; requires PostgreSQL
npm run db:seed     # idempotent synthetic seed; requires development DB and ALLOW_DEMO_SEED=true
npm run start:api   # run Express API; requires PostgreSQL and backend/.env
```

For running frontend/backend directly on the host, start PostgreSQL separately and set `DATABASE_URL` in `backend/.env` to use `localhost` rather than the Compose hostname `db`. Vite serves port `5173` and proxies `/api` to port `4000`; Docker Compose sets the API proxy target to the backend service name.

The gateway's interactive API reference is available at `http://localhost:5173/api/docs/`; its machine-readable OpenAPI document is at `/api/openapi.json`. The contract intentionally includes only implemented operations: health, categories, public product list/search, and product detail. Planned auth, write, social, review, and media-upload routes are not advertised.

## Current implementation boundary

The database-backed slice migrates and seeds eight clearly synthetic products, categories, demo users, vendor profiles, and stores into PostgreSQL. Migration 0002 adds pilot/core persistence tables for product variants and media metadata, follows, saved products, likes, and moderated reviews. Public catalogue browse/search/category/price APIs read the database through the Express gateway. The demo account records are disabled for authentication; sign-in, vendor onboarding, persistent likes/saves API behavior, product/media CRUD, and signed Cloudinary upload routes are not implemented. Sample image links remain external references and are not uploaded to Cloudinary by the seed. No real vendor or inventory claims are made. The app does not implement checkout, buyer payments, platform-managed orders, delivery, or service listings. XAF sample values remain illustrative; currency policy is still open.
