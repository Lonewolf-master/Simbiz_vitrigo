import {
  categoryListView,
  errorView,
  productDetailView,
  productListView,
} from '../views/catalogue-view.js';

function parseProductListQuery(queryParams) {
  const rawQuery = queryParams.q ?? '';
  const rawCategory = queryParams.category ?? '';
  const rawPage = queryParams.page ?? '1';
  const rawLimit = queryParams.limit ?? '12';
  const rawMinPrice = queryParams.minPrice ?? '';
  const rawMaxPrice = queryParams.maxPrice ?? '';

  if (
    [rawQuery, rawCategory, rawPage, rawLimit, rawMinPrice, rawMaxPrice].some(
      Array.isArray,
    )
  ) {
    return { error: 'Query parameters must be provided once.' };
  }

  const query = String(rawQuery).trim();
  const category = String(rawCategory).trim();
  const page = Number(rawPage);
  const limit = Number(rawLimit);
  const minPrice = rawMinPrice === '' ? null : Number(rawMinPrice);
  const maxPrice = rawMaxPrice === '' ? null : Number(rawMaxPrice);
  const valid =
    query.length <= 100 &&
    category.length <= 50 &&
    Number.isSafeInteger(page) &&
    page >= 1 &&
    Number.isInteger(limit) &&
    limit >= 1 &&
    limit <= 50 &&
    (minPrice === null || (Number.isSafeInteger(minPrice) && minPrice >= 0)) &&
    (maxPrice === null || (Number.isSafeInteger(maxPrice) && maxPrice >= 0)) &&
    (minPrice === null || maxPrice === null || minPrice <= maxPrice);

  if (!valid) {
    return {
      error:
        'Use a search of at most 100 characters, a valid category, page >= 1, and limit between 1 and 50.',
    };
  }

  return {
    value: {
      query,
      category,
      page,
      limit,
      minPrice,
      maxPrice,
    },
  };
}

export function createCatalogueController(catalogueModel) {
  return {
    async categories(_req, res, next) {
      try {
        return res.json(categoryListView(await catalogueModel.categories()));
      } catch (error) {
        return next(error);
      }
    },

    async listProducts(req, res, next) {
      const parsed = parseProductListQuery(req.query);
      if (parsed.error) {
        return res.status(400).json(errorView('INVALID_QUERY', parsed.error));
      }

      const { query, category, page, limit, minPrice, maxPrice } = parsed.value;
      try {
        const result = await catalogueModel.list({
          query,
          category,
          minPrice,
          maxPrice,
          limit,
          offset: (page - 1) * limit,
        });
        return res.json(productListView({ result, page, limit }));
      } catch (error) {
        return next(error);
      }
    },

    async productDetail(req, res, next) {
      try {
        const product = await catalogueModel.findById(req.params.id);
        if (!product) {
          return res
            .status(404)
            .json(errorView('PRODUCT_NOT_FOUND', 'Product not found.'));
        }
        return res.json(productDetailView(product));
      } catch (error) {
        return next(error);
      }
    },
  };
}
