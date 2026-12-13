import test from 'node:test';
import assert from 'node:assert/strict';
import { createRequestMetrics, normalizeRequestMethod } from '../src/observability/request-metrics.js';

test('request methods are bounded before they reach structured logs or metric labels', () => {
  assert.equal(normalizeRequestMethod('GET'), 'GET');
  assert.equal(normalizeRequestMethod('UNRECOGNIZED-USER-VALUE'), 'OTHER');
  assert.equal(normalizeRequestMethod(undefined), 'OTHER');
});

test('request metrics aggregate bounded route templates and duration/error totals', () => {
  const metrics = createRequestMetrics();
  metrics.record({ method: 'GET', route: '/products/:id', status: 200, durationMs: 12 });
  metrics.record({ method: 'GET', route: '/products/:id', status: 200, durationMs: 8 });
  metrics.record({ method: 'POST', route: '/unmatched', status: 503, durationMs: 30 });
  assert.deepEqual(metrics.snapshot(), [
    { method: 'GET', route: '/products/:id', status: 200, requests: 2, duration_ms_total: 20, server_errors: 0 },
    { method: 'POST', route: '/unmatched', status: 503, requests: 1, duration_ms_total: 30, server_errors: 1 },
  ]);
});

test('request metric snapshots can flush and reset their interval window', () => {
  const metrics = createRequestMetrics();
  metrics.record({ method: 'GET', route: '/live', status: 200, durationMs: 2 });
  assert.equal(metrics.snapshotAndReset().length, 1);
  assert.deepEqual(metrics.snapshot(), []);
});

test('request metrics avoid high-cardinality methods and raw path labels', () => {
  const metrics = createRequestMetrics();
  metrics.record({ method: 'PERSONALIZED', route: `/users/${'sensitive/'.repeat(30)}`, status: 200, durationMs: NaN });
  const [entry] = metrics.snapshot();
  assert.equal(entry.method, 'OTHER');
  assert.equal(entry.route, 'unmatched');
  assert.equal(entry.duration_ms_total, 0);
});
