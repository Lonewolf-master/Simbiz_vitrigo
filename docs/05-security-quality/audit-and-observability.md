# Audit and Observability

## Status

**Partially implemented baseline.** Request logging and request IDs exist for the current API; domain audit events, metrics, traces, dashboards, alert ownership, and retention are planned.

## Current implementation

Structured request/error logs include event, request ID, method, path, status, duration, and safe error message. Caller request IDs are bounded and sanitized. The current logging path must not be extended with credentials, message bodies, or unnecessary personal data.

## Required audit/event model

Approved domain events should record event/version/time, actor or anonymous session class, target, source surface, constrained properties, privacy class, retention, retry/idempotency, and producer/consumer. Sensitive administrative actions require actor, action, target, reason, time, and append-only history.

## Operations still required

Define metrics, health dashboards, error/latency alerts, security-event monitoring, redaction review, retention, on-call ownership, incident escalation, and restore evidence after capacity, privacy, hosting, and retention decisions are approved.

## Traceability

SRS §§13, 15–17; `NFR-OBS-*`, `SEC-*`, `OPS-*`; TODO-0019, TODO-0073–0078, TODO-0084, TODO-0103–0105, TODO-0113.
