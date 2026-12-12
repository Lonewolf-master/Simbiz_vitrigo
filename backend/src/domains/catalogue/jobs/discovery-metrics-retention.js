import { safeErrorFields } from '../../../observability/safe-error.js';

export function startDiscoveryMetricsRetentionJob({
  catalogueModel,
  intervalMs = 24 * 60 * 60 * 1000,
  logger = console,
  schedule = setInterval,
  cancel = clearInterval,
}) {
  let stopped = false;
  let inFlight = null;

  const run = async () => {
    if (stopped || inFlight) return inFlight;
    inFlight = (async () => {
      try {
        await catalogueModel.maintainDiscoveryMetrics();
      } catch (error) {
        logger.warn(JSON.stringify({
          event: 'discovery_metrics_retention_failed',
          ...safeErrorFields(error),
        }));
      }
    })().finally(() => { inFlight = null; });
    return inFlight;
  };

  void run();
  const timer = schedule(run, intervalMs);
  timer?.unref?.();
  return async () => {
    stopped = true;
    cancel(timer);
    await inFlight;
  };
}
