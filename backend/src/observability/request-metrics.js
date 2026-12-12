const SAFE_METHODS = new Set(['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS', 'HEAD']);
const MAX_ROUTE_LABEL_LENGTH = 180;

export function normalizeRequestMethod(method) {
  return SAFE_METHODS.has(method) ? method : 'OTHER';
}

function normalizeRoute(route) {
  if (typeof route !== 'string' || route.length > MAX_ROUTE_LABEL_LENGTH) return 'unmatched';
  return route.startsWith('/') ? route : `/${route}`;
}

export function createRequestMetrics() {
  const aggregates = new Map();
  return Object.freeze({
    record({ method, route, status, durationMs }) {
      const normalizedMethod = normalizeRequestMethod(method);
      const normalizedRoute = normalizeRoute(route);
      const normalizedStatus = Number.isInteger(status) && status >= 100 && status <= 599 ? status : 500;
      const duration = Number.isFinite(durationMs) && durationMs >= 0 ? durationMs : 0;
      const key = `${normalizedMethod} ${normalizedRoute} ${normalizedStatus}`;
      const current = aggregates.get(key) ?? {
        method: normalizedMethod,
        route: normalizedRoute,
        status: normalizedStatus,
        requests: 0,
        duration_ms_total: 0,
        server_errors: 0,
      };
      current.requests += 1;
      current.duration_ms_total += duration;
      if (normalizedStatus >= 500) current.server_errors += 1;
      aggregates.set(key, current);
    },
    snapshot() {
      return [...aggregates.values()].map((item) => ({ ...item }));
    },
    snapshotAndReset() {
      const current = [...aggregates.values()].map((item) => ({ ...item }));
      aggregates.clear();
      return current;
    },
  });
}
