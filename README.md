# Simbiz Vitrigo

A discovery-first platform for local physical goods. The repository contains the project specification and the first full-stack product slice.

## Applications

- `frontend/` — Vite + React single-page app. Vite proxies `/api` requests to the Express service in development.
- `backend/` — Node.js + Express JSON API. The initial catalogue is deliberately in-memory sample data; there is no database or user authentication yet.
- `docs/` — product and engineering specification. The SRS is `Local_Goods_Platform_SRS_v0.1.docx` at the repository root.

## Run locally

```sh
npm install
npm run dev
```

The frontend is served by Vite on port `5173`; the API listens on port `4000`. Open the Vite URL. Browser code calls relative `/api/...` paths, which Vite proxies to the backend.

Other commands:

```sh
npm run build       # production-build the frontend
npm test            # run backend API tests
npm run start:api   # start only the Express API
```

## Current implementation boundary

The current slice is a responsive product-discovery experience with category/search browsing, sample catalogue data loaded from the API, local-only like/save state, and a product detail view. Vendor contact is not connected to real vendor accounts yet. The experience does not implement checkout, buyer payments, platform-managed orders, delivery, or service listings. Product prices use XAF in sample data; no commercial or hosting decisions are implied by this scaffold.
