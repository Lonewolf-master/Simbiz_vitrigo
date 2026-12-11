# Contributing

## Change checklist

- Link the change to stable TODO and requirement IDs.
- Keep the backend as a modular monolith unless an approved architecture decision changes that boundary.
- Keep browser requests relative to `/api`; update OpenAPI when an implemented route changes.
- Review migrations for forward compatibility, idempotence, constraints, and seed safety.
- Add or update focused tests before broader validation.
- Run `npm test`, `npm run build`, `npm run audit`, and `git diff --check` before requesting review.
- Do not commit `.env` files, credentials, generated build output, or production data.

## Review and release controls

- Use a focused branch or reviewed pull request for implementation changes.
- Include changed TODO IDs, test results, acceptance status, and unresolved blockers in the change description.
- Require additional security review for authentication, authorization, secrets, uploads, integrations, and personal data.
- Review database migrations separately from application behavior and document rollback or forward-fix considerations.
- Do not merge a blocked or partial TODO as complete merely to fill a ten-TODO batch.
