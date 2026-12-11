import express from 'express';

export function createCatalogueRouter(repository) {
  const router = express.Router();

  router.get('/categories', async (_req, res, next) => {
    try {
      return res.json({ data: await repository.categories() });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/products', async (req, res, next) => {
    const rawQuery = req.query.q ?? '';
    const rawCategory = req.query.category ?? '';
    const rawPage = req.query.page ?? '1';
    const rawLimit = req.query.limit ?? '12';
    const rawMinPrice = req.query.minPrice ?? '';
    const rawMaxPrice = req.query.maxPrice ?? '';
    if (
      [rawQuery, rawCategory, rawPage, rawLimit, rawMinPrice, rawMaxPrice].some(
        Array.isArray,
      )
    ) {
      return res.status(400).json({
        error: {
          code: 'INVALID_QUERY',
          message: 'Query parameters must be provided once.',
        },
      });
    }

    const query = String(rawQuery).trim();
    const category = String(rawCategory).trim();
    const page = Number(rawPage);
    const limit = Number(rawLimit);
    const minPrice = rawMinPrice === '' ? null : Number(rawMinPrice);
    const maxPrice = rawMaxPrice === '' ? null : Number(rawMaxPrice);
    if (
      query.length > 100 ||
      category.length > 50 ||
      !Number.isSafeInteger(page) ||
      page < 1 ||
      !Number.isInteger(limit) ||
      limit < 1 ||
      limit > 50 ||
      (minPrice !== null &&
        (!Number.isSafeInteger(minPrice) || minPrice < 0)) ||
      (maxPrice !== null &&
        (!Number.isSafeInteger(maxPrice) || maxPrice < 0)) ||
      (minPrice !== null && maxPrice !== null && minPrice > maxPrice)
    ) {
      return res.status(400).json({
        error: {
          code: 'INVALID_QUERY',
          message:
            'Use a search of at most 100 characters, a valid category, page >= 1, and limit between 1 and 50.',
        },
      });
    }

    try {
      const result = await repository.list({
        query,
        category,
        minPrice,
        maxPrice,
        limit,
        offset: (page - 1) * limit,
      });
      return res.json({
        data: result.data,
        meta: { total: result.total, page, limit, source: 'postgresql' },
      });
    } catch (error) {
      return next(error);
    }
  });

  router.get('/products/:id', async (req, res, next) => {
    try {
      const product = await repository.findById(req.params.id);
      if (!product)
        return res.status(404).json({
          error: { code: 'PRODUCT_NOT_FOUND', message: 'Product not found.' },
        });
      return res.json({ data: product });
    } catch (error) {
      return next(error);
    }
  });

  return router;
}
