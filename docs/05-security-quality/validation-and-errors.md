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
    "request_id": "11111111-1111-4111-8111-111111111111"
  }
}
```

Every response includes `X-Request-Id`; every implemented JSON error body includes the same `request_id`. A caller-provided ID is preserved only when it matches UUID v4 syntax; all other input is replaced with a server-generated UUID v4 before it can enter a response header or request log. Error messages do not include credentials, database details, parser exception text, query values, or personal/message content. Malformed JSON is `400 INVALID_JSON`, oversized JSON is `413 REQUEST_TOO_LARGE`, unsupported JSON charset/encoding is `415 UNSUPPORTED_MEDIA_TYPE`, and transient database/network failures receive generic `503 SERVICE_UNAVAILABLE`, while unexpected application exceptions receive generic `500 INTERNAL_SERVER_ERROR`. The health/readiness route reports `503 DATABASE_UNAVAILABLE` when its database probe fails.

## Current catalogue validation

| Input | Rule | Response |
|---|---|---|
| Product/store-list `q` | Optional string, trimmed, maximum 100 characters | `400 INVALID_QUERY` |
| Product-list `category` | Optional string, trimmed, maximum 50 characters | `400 INVALID_QUERY` |
| Product/store-list `page` | Integer, minimum 1; defaults to 1 | `400 INVALID_QUERY` |
| Product/store-list `limit` | Integer from 1 through 50; defaults to 12 | `400 INVALID_QUERY` |
| Product-list `minPrice`, `maxPrice` | Optional safe non-negative integers; minimum cannot exceed maximum | `400 INVALID_QUERY` |
| Product-list `availability` | Empty or one of `in_stock`, `out_of_stock`, `pre_order`, `discontinued` | `400 INVALID_QUERY` |
| Product-list `sort` | `recommended`, `price_asc`, or `rating_desc`; defaults to `recommended` | `400 INVALID_QUERY` |
| Product-list `attribute` | Optional single `key:value`; category must be supplied, key must be declared filterable, and value must match its schema | `400 INVALID_QUERY` or `400 INVALID_ATTRIBUTE_FILTER` |
| Repeated list query parameter | Each supported parameter may be supplied once only | `400 INVALID_QUERY` |
| Product/category/store identifier | Must resolve to a publicly available record | `404 PRODUCT_NOT_FOUND`, `CATEGORY_NOT_FOUND`, or `STORE_NOT_FOUND` |
| JSON request body | Maximum 32 KiB; parser accepts JSON only for JSON content types | `400 INVALID_JSON`, `413 REQUEST_TOO_LARGE`, or `415 UNSUPPORTED_MEDIA_TYPE` for unsupported JSON charset/encoding |

Database constraints additionally enforce non-negative prices, three-character currency values, non-empty catalogue identifiers, valid media references, JSON object attributes, and valid variant price/currency pairs.

## Correlation and retry boundaries

- `X-Request-Id` is a server-issued UUID v4 correlation token. Caller values are accepted only when UUID v4-shaped; otherwise a new UUID v4 is generated. This excludes time/node-bearing UUID variants from being copied into logs. The token is not an authentication credential and must not contain user data.
- The current gateway is read-only for catalogue operations. `GET` requests do not mutate catalogue state and may be retried by a client when appropriate, but the API does not currently define automatic retry policy, backoff, or `Retry-After` behavior.
- No write endpoint or idempotency-key contract is implemented. Do not infer POST retry safety, duplicate suppression, or exactly-once behavior. Sensitive write retries require a future documented owner/domain contract.

## Error code ownership

| Code | Owner | Current status |
|---|---|---|
| `INVALID_QUERY` | Catalogue controller | Implemented |
| `INVALID_JSON` | Application request parser | Implemented |
| `REQUEST_TOO_LARGE` | Application request parser | Implemented |
| `UNSUPPORTED_MEDIA_TYPE` | Application request parser | Implemented |
| `PRODUCT_NOT_FOUND` | Catalogue controller | Implemented |
| `NOT_FOUND` | API gateway | Implemented |
| `DATABASE_UNAVAILABLE` | Health controller | Implemented |
| `SERVICE_UNAVAILABLE` | Application error handler | Implemented for transient database/network failures |
| `INTERNAL_SERVER_ERROR` | Application error handler | Implemented for unexpected application failures; generic public message |
| Authentication/authorization errors | Identity & Access | Planned |
| Conflict, rate-limit, idempotency, moderation, and integration errors | Owning domain | Planned |

## Source traceability

- SRS §7 and §12.1: input validation, stable API behavior, and documented errors.
- SRS §15.1: secure error handling and input validation.
- `TODO-0018`: API behavior standardization.
- `TODO-0024` and `TODO-0025`: database invariants and category-driven attributes.
- `docs/03-interfaces/api.md`: broader target API contract, with current implementation boundaries explicitly noted.
