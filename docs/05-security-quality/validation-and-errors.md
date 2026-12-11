# Validation and Errors

## Status

**Draft implementation contract.** Implemented rules below describe the current anonymous catalogue gateway. Authentication, write validation, authorization, rate limiting, and idempotency remain planned until their linked TODOs and decisions are delivered.

## Implemented response shape

Gateway errors use a stable JSON envelope:

```json
{
  "error": {
    "code": "INVALID_QUERY",
    "message": "Use a valid query.",
    "request_id": "correlation-id"
  }
}
```

Every response includes `X-Request-Id`. A safe caller-provided value is preserved; otherwise the gateway generates one. Error messages do not include credentials, database details, query values, or personal/message content.

## Current catalogue validation

| Input | Rule | Response |
|---|---|---|
| `q` | Optional string, maximum 100 characters | `400 INVALID_QUERY` |
| `category` | Optional string, maximum 50 characters | `400 INVALID_QUERY` |
| `page` | Integer, minimum 1 | `400 INVALID_QUERY` |
| `limit` | Integer from 1 through 50 | `400 INVALID_QUERY` |
| `minPrice`, `maxPrice` | Optional safe non-negative integers; minimum cannot exceed maximum | `400 INVALID_QUERY` |
| Product ID | Must resolve to a published product | `404 PRODUCT_NOT_FOUND` |

Database constraints additionally enforce non-negative prices, three-character currency values, non-empty catalogue identifiers, valid media references, JSON object attributes, and valid variant price/currency pairs.

## Error code ownership

| Code | Owner | Current status |
|---|---|---|
| `INVALID_QUERY` | Catalogue controller | Implemented |
| `PRODUCT_NOT_FOUND` | Catalogue controller | Implemented |
| `NOT_FOUND` | API gateway | Implemented |
| `DATABASE_UNAVAILABLE` | Health controller | Implemented |
| `SERVICE_UNAVAILABLE` | Application error handler | Implemented |
| Authentication/authorization errors | Identity & Access | Planned |
| Conflict, rate-limit, idempotency, moderation, and integration errors | Owning domain | Planned |

## Source traceability

- SRS §7 and §12.1: input validation, stable API behavior, and documented errors.
- SRS §15.1: secure error handling and input validation.
- `TODO-0018`: API behavior standardization.
- `TODO-0024` and `TODO-0025`: database invariants and category-driven attributes.
- `docs/03-interfaces/api.md`: broader target API contract, with current implementation boundaries explicitly noted.
