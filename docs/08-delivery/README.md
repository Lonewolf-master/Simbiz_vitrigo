# Delivery Handoff — Start Here

This README is the agent handoff for implementation work. Read it at the beginning of each session, then read the current TODO and changelog before changing code or documentation.

## Required reading order for the next agent

1. [`../../AGENTS.md`](../../AGENTS.md) — mandatory traceability, authority, and decision-status rules.
2. [`../../master.prompt.md`](../../master.prompt.md) — project discovery and documentation-engineering instructions.
3. [`../../Local_Goods_Platform_SRS_v0.1.docx`](../../Local_Goods_Platform_SRS_v0.1.docx) — full-system source baseline; it is a working draft pending stakeholder approval.
4. [`../README.md`](../README.md) — current docs index and planned documentation areas.
5. [`source-inventory.md`](source-inventory.md) — source files, authority classification, current implementation evidence, and known coverage gaps.
6. [`implementation-todo.md`](implementation-todo.md) — authoritative implementation backlog (144 stable `TODO-XXXX` items).
7. [`CHANGELOG.md`](CHANGELOG.md) — chronological work log and previous-session handoff.
8. Check `git status --short --branch`, the current branch/PR state, and relevant source files before starting.

Do not rely on this README or changelog instead of the SRS, decision log, canonical requirements, or current implementation. Re-check them when a task depends on a product or architecture decision.

## Current handoff snapshot

| Snapshot field | Current value |
|---|---|
| Date | 2026-12-11 (UTC) |
| Branch | `arena/2ac0221c-simbiz-vitrigo` (active) |
| Latest committed implementation | `567a9d3` — “Refactor catalogue backend into MVC layers” |
| PR #3 | Merged into `main` |
| PR #4 | Merged into `main`; frontend acceptance checkboxes remain open until the user reports test results |
| PR #5 | Merged into `main` — PostgreSQL/Docker/seed follow-on |
| PR #6 | Merged into `main`; the user-acceptance TODOs remain open |
| Current PR | [#7](https://github.com/Lonewolf-master/Simbiz_vitrigo/pull/7), draft for the MVC refactor and price-filter fix |
| Local worktree | Gateway/OpenAPI and pilot-schema implementation is merged. MVC refactor, whole-number price validation, frontend unit tests, and app-specific `.gitignore` files are committed and pushed on this branch. Docker is not installed in the sandbox; the live preview uses ephemeral PGlite, not persistent Docker PostgreSQL data. |

### Prototype already present

- `frontend/`: Vite + React responsive PWA; relative `/api` calls are proxied to Express. Docker Compose directs the proxy to the `backend` service.
- `backend/`: Node.js + Express, PostgreSQL `pg` pool/repository, versioned SQL migration runner, and idempotent development-only demo seed.
- `docker-compose.yml` defines frontend, backend, and PostgreSQL 16 services. `.env.example` and `backend/.env.example` contain local placeholders; actual `.env` files are gitignored.
- Eight synthetic catalogue products, six categories, and disabled demo identities/vendors/stores are seeded by the local development setup. Public catalogue reads are database-backed.
- Cloudinary SDK configuration and backend-only credential slots are present. Signed image uploads are not implemented; existing third-party sample photos are not copied to Cloudinary.
- Likes/saves remain local preview state. Authentication, vendor onboarding, authorization, product/media CRUD, real vendor contact, analytics pipelines, and admin moderation remain unimplemented.
- Product/store data and ratings in the prototype are illustrative and must never be represented as verified businesses, real inventory, or confirmed sales.

**Do not mark an implementation TODO complete merely because a UI or sample API exists.** Close a TODO only when its full acceptance evidence is met, tests pass, required documentation is updated, and the relevant authority-approved behavior is implemented.

## Backlog status and where to resume

- The end-to-end backlog is [`implementation-todo.md`](implementation-todo.md), with stable IDs currently through `TODO-0144`; the gateway/schema batch is defined and remains pending acceptance.
- No implementation TODO is marked complete at this handoff; the prototype only partially demonstrates some future requirements. The README audit checkboxes in the TODO are completed evidence, not completion of all product features.
- `TODO-0121`–`TODO-0130` cover the discovery/PWA frontend slice from merged PR #4; leave their completion checkboxes open until user acceptance is confirmed. `TODO-0131`–`TODO-0134` cover the PostgreSQL/Docker/Cloudinary demo catalogue in merged PR #5; implementation merge does not replace the required frontend acceptance. The new API gateway/pilot schema follow-on also remains unaccepted and must not close broader production parent TODOs.
- The user explicitly held TODO-0005 and TODO-0006–0010 still require decisions. TODO-0001 source inventory is drafted and awaiting document-viewer review; TODO-0002–0004 remain open. Do not silently skip or close those governance tasks, but they are not part of the current frontend-only batch.
- Create the requested PR only after all ten active tasks have working frontend behavior and the user has received one browser-preview test per task.
- The plan records known blockers, including the SRS/documentation open-decision numbering mismatch; the pilot timing conflict for sub-stores; and 12 absent documentation targets listed as Planned. Do not silently resolve them.
- Work not dependent on an open decision may continue, consistent with `AGENTS.md` and `master.prompt.md`.

## Ten-TODO PR and test protocol

1. Plan each implementation PR around **ten completed TODO IDs**, as requested by the user. Keep the batch cohesive and list all ten IDs in the PR description. Never mark a blocked or partial task complete merely to reach ten; if a decision or dependency blocks the batch, pause and ask the user to re-scope it.
2. Before coding, identify each TODO's acceptance evidence and write a task-specific test plan. If a task is too broad to test or safely fit in the batch, propose a smaller linked TODO or ask before changing the backlog.
3. Run supporting automated checks internally. For application TODOs, the user's acceptance verification is **frontend-only**: provide exact steps to exercise the task in the running browser preview. For documentation-only TODOs, use the document viewer (the user-approved exception). Do not ask the user to run terminal commands, `curl`, direct API calls, database queries, or API-client tools.
4. Give the user a separate acceptance test for **each of the ten TODOs**. Use the frontend preview for app tasks and the document viewer for docs-only tasks, as the user approved. Keep a task open until its acceptance test passes. Internal unit/build checks are useful evidence but do not replace the requested user verification.
5. A documentation-only, infrastructure-only, or backend-only task may have no frontend-observable behavior. Do not invent a UI success or mark it user-verified; either provide a real frontend route that exercises it or pause that task and ask the user whether to allow a non-frontend review for that exception.
6. Add completed task IDs to `CHANGELOG.md` only after the task works and its required verification is complete. Include internal check results, the user's frontend test result, commit/PR state, blockers, and the exact next task/batch. If frontend verification is pending or impossible, keep the task open and do not log it as completed.
7. Do not commit or push unrelated/unreviewed work as part of the ten-task batch. Preserve the current branch and verify its PR state before creating another PR.

## Developer commands

From the repository root:

```sh
cp .env.example .env
cp backend/.env.example backend/.env
docker compose up --build  # PostgreSQL + migrations + demo seed + API + frontend
npm test                  # API tests plus PostgreSQL-compatible migration/seed integration test
npm run build             # frontend production build
```

The Compose setup serves Vite on port 5173, Express on port 4000, and PostgreSQL on port 5432. The browser uses relative `/api` URLs. Database migrations run before the development-only idempotent seed. Cloudinary credentials are optional for catalogue browsing; the upload route is not implemented. Docker is not installed in this sandbox, so the Compose stack still needs a local Docker run before claiming container acceptance.

## Handoff maintenance rules

At the end of each implementation session:

1. Update `implementation-todo.md` only with evidence-backed status changes; keep IDs stable.
2. Append a dated entry to [`CHANGELOG.md`](CHANGELOG.md): summary, files/areas changed, tests/builds actually run, commit/PR state, unresolved decisions, and the exact next task ID.
3. Update this README's snapshot only when branch, commit/PR, worktree, backlog count, or next task changes.
4. Report any mismatch between a source document, README/index, backlog, and implementation instead of papering it over.
5. Keep scope guards visible: physical goods only; no buyer checkout/payments/orders/delivery; WhatsApp click is not proof of inquiry/sale; training certification is not business verification.
