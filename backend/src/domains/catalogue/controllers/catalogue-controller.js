import {
  categoryListView,
  errorView,
  productDetailView,
  productListView,
  storeDetailView,
} from '../views/catalogue-view.js';
import { safeErrorFields } from '../../../observability/safe-error.js';
import { validateAttributeFilterValue } from '../validation/attribute-validation.js';

function parseProductListQuery(queryParams) {
  const rawQuery = queryParams.q ?? '';
  const rawCategory = queryParams.category ?? '';
  const rawPage = queryParams.page ?? '1';
  const rawLimit = queryParams.limit ?? '12';
  const rawMinPrice = queryParams.minPrice ?? '';
  const rawMaxPrice = queryParams.maxPrice ?? '';
  const rawAvailability = queryParams.availability ?? '';
  const rawSort = queryParams.sort ?? 'recommended';
  const rawAttribute = queryParams.attribute ?? '';

  if (
    [rawQuery, rawCategory, rawPage, rawLimit, rawMinPrice, rawMaxPrice, rawAvailability, rawSort, rawAttribute].some(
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
  const availability = String(rawAvailability).trim();
  const allowedAvailability = ['in_stock', 'out_of_stock', 'pre_order', 'discontinued'];
  const sort = String(rawSort).trim();
  const attribute = String(rawAttribute).trim();
  const attributeMatch = attribute.match(/^([a-z][a-z0-9_]{0,49}):([^:]{1,100})$/i);
  const allowedSorts = ['recommended', 'price_asc', 'rating_desc'];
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
    (minPrice === null || maxPrice === null || minPrice <= maxPrice) &&
    (availability === '' || allowedAvailability.includes(availability)) &&
    allowedSorts.includes(sort) &&
    (attribute === '' || (category.length > 0 && category.toLowerCase() !== 'all goods' && attributeMatch && attributeMatch[2].trim().length > 0));

  if (!valid) {
    return {
      error:
        'Use valid search, category, attribute, pagination, price, availability, and sort values.',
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
      availability: availability || null,
      sort,
      attributeKey: attributeMatch?.[1].toLowerCase() ?? null,
      attributeValue: attributeMatch?.[2].trim() ?? null,
    },
  };
}

function recordCatalogueMetric(catalogueModel, method, attributes, req, event) {
  if (typeof catalogueModel[method] !== 'function') return;
  Promise.resolve()
    .then(() => catalogueModel[method](attributes))
    .catch((error) => console.warn(JSON.stringify({
      event,
      request_id: req.requestId,
      ...safeErrorFields(error),
    })));
}

function parseStoreListQuery(queryParams) {
  const rawQuery = queryParams.q ?? '';
  const rawPage = queryParams.page ?? '1';
  const rawLimit = queryParams.limit ?? '12';
  if ([rawQuery, rawPage, rawLimit].some(Array.isArray)) {
    return { error: 'Query parameters must be provided once.' };
  }
  const query = String(rawQuery).trim();
  const page = Number(rawPage);
  const limit = Number(rawLimit);
  if (query.length > 100 || !Number.isSafeInteger(page) || page < 1 || !Number.isInteger(limit) || limit < 1 || limit > 50) {
    return { error: 'Use a store search of at most 100 characters, page >= 1, and limit between 1 and 50.' };
  }
  return { value: { query, page, limit } };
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

    async categoryDetail(req, res, next) {
      try {
        const category = await catalogueModel.findCategoryBySlug(req.params.slug);
        if (!category) return res.status(404).json(errorView('CATEGORY_NOT_FOUND', 'Category not found.', req.requestId));
        return res.json({ data: category });
      } catch (error) {
        return next(error);
      }
    },

    async listProducts(req, res, next) {
      const parsed = parseProductListQuery(req.query);
      if (parsed.error) {
        return res.status(400).json(errorView('INVALID_QUERY', parsed.error, req.requestId));
      }

      const { query, category, page, limit, minPrice, maxPrice, availability, sort, attributeKey, attributeValue } = parsed.value;
      try {
        if (attributeKey) {
          const filterSchema = await catalogueModel.findCategoryFilterSchema(category);
          const filterDefinition = filterSchema?.properties?.[attributeKey];
          if (!filterDefinition?.filterable) {
            return res.status(400).json(errorView('INVALID_ATTRIBUTE_FILTER', 'This category attribute is not filterable.', req.requestId));
          }
          if (!validateAttributeFilterValue(attributeValue, filterDefinition)) {
            return res.status(400).json(errorView('INVALID_QUERY', 'The attribute filter value is not valid for this category.', req.requestId));
          }
        }
        const result = await catalogueModel.list({
          query,
          category,
          minPrice,
          maxPrice,
          availability,
          sort,
          attributeKey,
          attributeValue,
          limit,
          offset: (page - 1) * limit,
        });
        recordCatalogueMetric(
          catalogueModel,
          'recordDiscoveryOutcome',
          { category, noResults: result.total === 0 },
          req,
          'discovery_metric_write_failed',
        );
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
            .json(errorView('PRODUCT_NOT_FOUND', 'Product not found.', req.requestId));
        }
        recordCatalogueMetric(
          catalogueModel,
          'recordProductDetailView',
          { category: product.category },
          req,
          'product_detail_metric_write_failed',
        );
        return res.json(productDetailView(product));
      } catch (error) {
        return next(error);
      }
    },

    async listStores(req, res, next) {
      const parsed = parseStoreListQuery(req.query);
      if (parsed.error) return res.status(400).json(errorView('INVALID_QUERY', parsed.error, req.requestId));
      const { query, page, limit } = parsed.value;
      try {
        const result = await catalogueModel.listStores({ query, limit, offset: (page - 1) * limit });
        return res.json({ data: result.data, meta: { total: result.total, page, limit, total_pages: Math.ceil(result.total / limit), has_next: page < Math.ceil(result.total / limit), source: 'postgresql' } });
      } catch (error) {
        return next(error);
      }
    },

    async storeDetail(req, res, next) {
      try {
        const store = await catalogueModel.findStoreBySlug(req.params.slug);
        if (!store) {
          return res.status(404).json(errorView('STORE_NOT_FOUND', 'Store not found.', req.requestId));
        }
        recordCatalogueMetric(
          catalogueModel,
          'recordStoreDetailView',
          {},
          req,
          'store_detail_metric_write_failed',
        );
        return res.json(storeDetailView(store));
      } catch (error) {
        return next(error);
      }
    },
  };
}
