import express from 'express';
import { randomUUID } from 'node:crypto';
import { catalogueModel } from './domains/catalogue/models/catalogue-model.js';
import { createGatewayRouter } from './gateway/router.js';
import { safeErrorFields } from './observability/safe-error.js';
import { createRequestMetrics, normalizeRequestMethod } from './observability/request-metrics.js';

export function createApp(catalogueModelInstance = catalogueModel) {
  const app = express();
  const requestMetrics = createRequestMetrics();
  app.locals.requestMetrics = requestMetrics;
  app.disable('x-powered-by');
  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('X-Frame-Options', 'DENY');
    res.setHeader('Cache-Control', 'no-store');
    res.setHeader('Referrer-Policy', 'no-referrer');
    next();
  });
  app.use((req, res, next) => {
    const requestedId = req.get('x-request-id')?.trim();
    const requestId = requestedId && /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(requestedId)
      ? requestedId
      : randomUUID();
    req.requestId = requestId;
    res.setHeader('X-Request-Id', requestId);
    next();
  });
  app.use((req, res, next) => {
    const startedAt = process.hrtime.bigint();
    res.on('finish', () => {
      const durationMs = Number(process.hrtime.bigint() - startedAt) / 1_000_000;
      const route = req.route?.path ? `${req.baseUrl}${req.route.path}` : 'unmatched';
      const method = normalizeRequestMethod(req.method);
      requestMetrics.record({ method, route, status: res.statusCode, durationMs });
      console.log(JSON.stringify({
        event: 'http_request',
        request_id: req.requestId,
        method,
        route,
        status: res.statusCode,
        duration_ms: Math.round(durationMs * 100) / 100,
      }));
    });
    next();
  });
  app.use(express.json({ limit: '32kb' }));
  const gatewayRouter = createGatewayRouter({ catalogueModel: catalogueModelInstance });
  app.use('/api/v1', gatewayRouter);
  app.use('/api', gatewayRouter);

  app.use((error, req, res, _next) => {
    const parserErrors = {
      'entity.parse.failed': { status: 400, code: 'INVALID_JSON', message: 'Request body must be valid JSON.' },
      'entity.too.large': { status: 413, code: 'REQUEST_TOO_LARGE', message: 'Request body exceeds the allowed size.' },
      'encoding.unsupported': { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Request body encoding is not supported.' },
      'charset.unsupported': { status: 415, code: 'UNSUPPORTED_MEDIA_TYPE', message: 'Request body encoding is not supported.' },
    };
    const databaseCode = typeof error?.code === 'string' ? error.code : '';
    const isTransientDatabaseFailure = /^08/.test(databaseCode)
      || ['ECONNREFUSED', 'ETIMEDOUT', 'ENOTFOUND', '57P01', '57P03', '53300'].includes(databaseCode);
    const publicError = parserErrors[error?.type] ?? (isTransientDatabaseFailure
      ? {
        status: 503,
        code: 'SERVICE_UNAVAILABLE',
        message: 'The catalogue service is temporarily unavailable.',
      }
      : {
        status: 500,
        code: 'INTERNAL_SERVER_ERROR',
        message: 'An unexpected error occurred.',
      });
    console.error(JSON.stringify({
      event: 'api_error',
      request_id: req.requestId,
      ...safeErrorFields(error),
      ...(parserErrors[error?.type] ? { error_code: publicError.code } : {}),
    }));
    return res.status(publicError.status).json({
      error: {
        code: publicError.code,
        message: publicError.message,
        request_id: req.requestId,
      },
    });
  });

  return app;
}

export const app = createApp();
