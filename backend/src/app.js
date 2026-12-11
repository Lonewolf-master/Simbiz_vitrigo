import express from 'express';
import { catalogueRepository } from './db/catalogue-repository.js';
import { cloudinaryConfigured } from './config/cloudinary.js';

export function createApp(repository = catalogueRepository) {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '32kb' }));

  app.get('/api/health', async (_req, res) => {
    try {
      await repository.health();
      return res.json({ status: 'ok', service: 'simbiz-api', mode: 'postgresql', media: cloudinaryConfigured ? 'cloudinary' : 'not-configured' });
    } catch {
      return res.status(503).json({ error: { code: 'DATABASE_UNAVAILABLE', message: 'The catalogue database is not available.' } });
    }
  });

  app.get('/api/categories', async (_req, res, next) => {
    try {
      return res.json({ data: await repository.categories() });
    } catch (error) {
      return next(error);
    }
  });

  app.get('/api/products', async (req, res, next) => {
    const rawQuery = req.query.q ?? '';
    const rawCategory = req.query.category ?? '';
    const rawPage = req.query.page ?? '1';
    const rawLimit = req.query.limit ?? '12';
    const rawMinPrice = req.query.minPrice ?? '';
    const rawMaxPrice = req.query.maxPrice ?? '';
    if ([rawQuery, rawCategory, rawPage, rawLimit, rawMinPrice, rawMaxPrice].some(Array.isArray)) {
      return res.status(400).json({ error: { code: 'INVALID_QUERY', message: 'Query parameters must be provided once.' } });
    }

    const query = String(rawQuery).trim();
    const category = String(rawCategory).trim();
    const page = Number(rawPage);
    const limit = Number(rawLimit);
    const minPrice = rawMinPrice === '' ? null : Number(rawMinPrice);
    const maxPrice = rawMaxPrice === '' ? null : Number(rawMaxPrice);
    if (query.length > 100 || category.length > 50 || !Number.isInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50 || (minPrice !== null && (!Number.isSafeInteger(minPrice) || minPrice < 0)) || (maxPrice !== null && (!Number.isSafeInteger(maxPrice) || maxPrice < 0)) || (minPrice !== null && maxPrice !== null && minPrice > maxPrice)) {
      return res.status(400).json({ error: { code: 'INVALID_QUERY', message: 'Use a search of at most 100 characters, a valid category, page >= 1, and limit between 1 and 50.' } });
    }

    try {
      const result = await repository.list({ query, category, minPrice, maxPrice, limit, offset: (page - 1) * limit });
      return res.json({
        data: result.data,
        meta: { total: result.total, page, limit, source: 'postgresql' },
      });
    } catch (error) {
      return next(error);
    }
  });

  app.get('/api/products/:id', async (req, res, next) => {
    try {
      const product = await repository.findById(req.params.id);
      if (!product) return res.status(404).json({ error: { code: 'PRODUCT_NOT_FOUND', message: 'Product not found.' } });
      return res.json({ data: product });
    } catch (error) {
      return next(error);
    }
  });

  app.use('/api', (_req, res) => {
    res.status(404).json({ error: { code: 'NOT_FOUND', message: 'API route not found.' } });
  });

  app.use((error, _req, res, _next) => {
    console.error('API request failed:', error.message);
    return res.status(503).json({ error: { code: 'SERVICE_UNAVAILABLE', message: 'The catalogue service is temporarily unavailable.' } });
  });

  return app;
}

export const app = createApp();
