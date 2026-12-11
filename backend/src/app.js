import express from 'express';
import { catalogueRepository } from './db/catalogue-repository.js';
import { createGatewayRouter } from './gateway/router.js';

export function createApp(repository = catalogueRepository) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));
  app.use('/api', createGatewayRouter({ catalogueRepository: repository }));

  app.use((error, _req, res, _next) => {
    console.error('API request failed:', error.message);
    return res.status(503).json({
      error: {
        code: 'SERVICE_UNAVAILABLE',
        message: 'The catalogue service is temporarily unavailable.',
      },
    });
  });

  return app;
}

export const app = createApp();
