import express from 'express';
import swaggerUi from 'swagger-ui-express';
import openApiDocument from '../openapi/openapi.json' with { type: 'json' };
import { cloudinaryConfigured } from '../config/cloudinary.js';
import { createCatalogueController } from '../domains/catalogue/controllers/catalogue-controller.js';
import { createCatalogueRoutes } from '../domains/catalogue/routes/catalogue-routes.js';
import { createHealthController } from './controllers/health-controller.js';

export function createGatewayRouter({ catalogueModel }) {
  const router = express.Router();

  router.get(
    '/health',
    createHealthController({
      catalogueModel,
      mediaConfigured: cloudinaryConfigured,
    }),
  );
  router.get('/live', (_req, res) => res.json({
    status: 'ok',
    service: 'simbiz-api-gateway',
  }));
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

  // The gateway dispatches to MVC route/controller/model layers in-process.
  const catalogueController = createCatalogueController(catalogueModel);
  router.use(createCatalogueRoutes(catalogueController));
  router.use((_req, res) => {
    res
      .status(404)
      .json({
        error: {
          code: 'NOT_FOUND',
          message: 'API route not found.',
          request_id: res.getHeader('X-Request-Id'),
        },
      });
  });
  return router;
}
