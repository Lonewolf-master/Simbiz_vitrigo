import test from 'node:test';
import assert from 'node:assert/strict';
import { startDiscoveryMetricsRetentionJob } from '../src/domains/catalogue/jobs/discovery-metrics-retention.js';

test('retention job runs immediately, schedules follow-up, and stops cleanly', async () => {
  let calls = 0;
  let scheduledRun;
  let delay;
  let cancelled;
  const timer = { unrefCalled: false, unref() { this.unrefCalled = true; } };
  const stop = startDiscoveryMetricsRetentionJob({
    catalogueModel: { async maintainDiscoveryMetrics() { calls += 1; } },
    intervalMs: 4321,
    schedule(run, interval) { scheduledRun = run; delay = interval; return timer; },
    cancel(value) { cancelled = value; },
    logger: { warn() {} },
  });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(calls, 1);
  assert.equal(delay, 4321);
  assert.equal(timer.unrefCalled, true);
  await scheduledRun();
  assert.equal(calls, 2);
  await stop();
  assert.equal(cancelled, timer);
});

test('stopping retention job waits for its active maintenance query', async () => {
  let finishMaintenance;
  const maintenance = new Promise((resolve) => { finishMaintenance = resolve; });
  const stop = startDiscoveryMetricsRetentionJob({
    catalogueModel: { async maintainDiscoveryMetrics() { await maintenance; } },
    schedule() { return { unref() {} }; },
    cancel() {},
    logger: { warn() {} },
  });
  let stopped = false;
  await new Promise((resolve) => setImmediate(resolve));
  const stopping = stop().then(() => { stopped = true; });
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(stopped, false);
  finishMaintenance();
  await stopping;
  assert.equal(stopped, true);
});

test('retention job reports only safe metadata and survives maintenance failures', async () => {
  const warnings = [];
  const stop = startDiscoveryMetricsRetentionJob({
    catalogueModel: { async maintainDiscoveryMetrics() { throw Object.assign(new Error('private'), { code: '08006' }); } },
    schedule() { return { unref() {} }; },
    cancel() {},
    logger: { warn(message) { warnings.push(message); } },
  });
  await new Promise((resolve) => setImmediate(resolve));
  stop();
  assert.equal(warnings.length, 1);
  assert.doesNotMatch(warnings[0], /private/);
  assert.match(warnings[0], /discovery_metrics_retention_failed/);
});
