import express from 'express';
import { randomUUID } from 'node:crypto';
import { catalogueModel } from './domains/catalogue/models/catalogue-model.js';
import { createGatewayRouter } from './gateway/router.js';

export function createApp(catalogueModelInstance = catalogueModel) {
  const app = express();
  app.disable('x-powered-by');
  app.use((req, res, next) => {
    const requestedId = req.get('x-request-id')?.trim();
    const requestId = requestedId && /^[A-Za-z0-9._:-]{1,100}$/.test(requestedId)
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
      console.log(JSON.stringify({
        event: 'http_request',
        request_id: req.requestId,
        method: req.method,
        path: req.path,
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

  app.use((error, _req, res, _next) => {
    console.error(JSON.stringify({
      event: 'api_error',
      request_id: _req.requestId,
      message: error.message,
    }));
    return res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'The catalogue service is temporarily unavailable.',
        request_id: _req.requestId,
      },
    });
  });

  return app;
}

export const app = createApp();
