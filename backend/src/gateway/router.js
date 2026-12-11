import express from 'express';
import swaggerUi from 'swagger-ui-express';
import openApiDocument from '../openapi/openapi.json' with { type: 'json' };
import { cloudinaryConfigured } from '../config/cloudinary.js';
import { createCatalogueRouter } from '../domains/catalogue/router.js';

export function createGatewayRouter({ catalogueRepository }) {
  const router = express.Router();

  router.get('/health', async (_req, res) => {
    try {
      await catalogueRepository.health();
      return res.json({
        status: 'ok',
        service: 'simbiz-api-gateway',
        mode: 'postgresql',
        media: cloudinaryConfigured ? 'cloudinary' : 'not-configured',
      });
    } catch {
      return res.status(503).json({
        error: {
          code: 'DATABASE_UNAVAILABLE',
          message: 'The catalogue database is not available.',
        },
      });
    }
  });

  router.get('/openapi.json', (_req, res) => res.json(openApiDocument));
  router.use(
    '/docs',
    swaggerUi.serve,
    swaggerUi.setup(openApiDocument, {
      explorer: false,
      customSiteTitle: 'Simbiz Vitrigo API Reference',
      swaggerOptions: {
        persistAuthorization: false,
        displayRequestDuration: true,
      },
    }),
  );

  // Gateway dispatches into the catalogue domain module in this modular monolith.
  router.use(createCatalogueRouter(catalogueRepository));
  router.use((_req, res) => {
    res
      .status(404)
      .json({ error: { code: 'NOT_FOUND', message: 'API route not found.' } });
  });
  return router;
}
