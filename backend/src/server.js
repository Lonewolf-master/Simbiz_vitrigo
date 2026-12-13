import { app } from './app.js';
import { runtimeConfig } from './config/env.js';
import { catalogueModel } from './domains/catalogue/models/catalogue-model.js';
import { startDiscoveryMetricsRetentionJob } from './domains/catalogue/jobs/discovery-metrics-retention.js';
import { pool } from './db/pool.js';
import { safeErrorFields } from './observability/safe-error.js';

const port = runtimeConfig.port;
const server = app.listen(port, '0.0.0.0', () => {
  console.log(JSON.stringify({ event: 'server_listening', address: '0.0.0.0', port }));
});

const metricsFlushIntervalMs = 60_000;
function flushRequestMetrics() {
  const metrics = app.locals.requestMetrics.snapshotAndReset();
  if (metrics.length) {
    console.log(JSON.stringify({
      event: 'http_request_metrics',
      interval_ms: metricsFlushIntervalMs,
      aggregates: metrics,
    }));
  }
}
const metricsFlushTimer = setInterval(flushRequestMetrics, metricsFlushIntervalMs);
metricsFlushTimer.unref();
const stopDiscoveryMetricsRetentionJob = startDiscoveryMetricsRetentionJob({ catalogueModel });

let shutdownStarted = false;
const shutdownTimeoutMs = 10_000;

server.on('error', (error) => {
  console.error(JSON.stringify({ event: 'http_server_error', ...safeErrorFields(error) }));
  if (shutdownStarted) return;
  shutdownStarted = true;
  clearInterval(metricsFlushTimer);
  flushRequestMetrics();
  server.closeAllConnections?.();
  server.close(() => {
    void (async () => {
      await stopDiscoveryMetricsRetentionJob();
      await pool.end();
      process.exitCode = 1;
    })().catch((cleanupError) => {
      console.error(JSON.stringify({ event: 'server_error_cleanup_failed', ...safeErrorFields(cleanupError) }));
      process.exitCode = 1;
    });
  });
});

async function shutdown(signal) {
  if (shutdownStarted) {
    console.warn(JSON.stringify({ event: 'shutdown_already_in_progress', signal }));
    server.closeAllConnections?.();
    return;
  }
  shutdownStarted = true;
  clearInterval(metricsFlushTimer);
  flushRequestMetrics();
  console.log(JSON.stringify({ event: 'shutdown_started', signal }));
  const forceExitTimer = setTimeout(() => {
    console.error(JSON.stringify({ event: 'shutdown_timeout', timeout_ms: shutdownTimeoutMs }));
    server.closeAllConnections?.();
    process.exit(1);
  }, shutdownTimeoutMs);
  forceExitTimer.unref();

  server.close(async (serverError) => {
    await stopDiscoveryMetricsRetentionJob();
    if (serverError) {
      console.error(JSON.stringify({ event: 'http_server_close_failed', ...safeErrorFields(serverError) }));
    }
    try {
      await pool.end();
      clearTimeout(forceExitTimer);
      process.exit(serverError ? 1 : 0);
    } catch (error) {
      console.error(JSON.stringify({ event: 'database_pool_close_failed', ...safeErrorFields(error) }));
      clearTimeout(forceExitTimer);
      process.exit(1);
    }
  });
  server.closeIdleConnections?.();
}

process.on('SIGTERM', () => void shutdown('SIGTERM'));
process.on('SIGINT', () => void shutdown('SIGINT'));
