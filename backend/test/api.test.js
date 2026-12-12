import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { categoryAttributeSchemas, demoProducts, slugify } from '../src/demo/catalogue.js';

let server;
let baseUrl;

const recordedProductViews = [];
let recordedStoreViews = 0;
const repository = {
  async health() { return true; },
  async recordProductDetailView(attributes) { recordedProductViews.push(attributes); },
  async recordStoreDetailView() { recordedStoreViews += 1; },
  async categories() { return ['All goods', ...new Set(demoProducts.map(({ category }) => category))]; },
  async findCategoryBySlug(slug) {
    const product = demoProducts.find(({ category }) => slugify(category) === slug);
    return product ? { slug, name: product.category, attribute_schema: categoryAttributeSchemas[product.category] } : null;
  },
  async findCategoryFilterSchema(nameOrSlug) {
    const product = demoProducts.find(({ category }) => category.toLowerCase() === nameOrSlug.toLowerCase() || slugify(category) === nameOrSlug.toLowerCase());
    return product ? categoryAttributeSchemas[product.category] : null;
  },
  async list({ query, category, minPrice, maxPrice, availability, sort = 'recommended', attributeKey, attributeValue, limit, offset }) {
    const normalizedQuery = query.toLowerCase();
    const filtered = demoProducts.filter((product) => {
      const searchable = `${product.name} ${product.category} ${product.store} ${product.city} ${product.distance}`.toLowerCase();
      return (!category || category.toLowerCase() === 'all goods' || product.category.toLowerCase() === category.toLowerCase() || slugify(product.category) === category.toLowerCase())
        && (!normalizedQuery || searchable.includes(normalizedQuery))
        && (minPrice === null || product.price >= minPrice)
        && (maxPrice === null || product.price <= maxPrice)
        && (!availability || (product.availability ?? 'in_stock') === availability)
        && (!attributeKey || String(product.attributes?.[attributeKey]) === attributeValue);
    });
    const sorted = [...filtered].sort((a, b) => sort === 'price_asc' ? a.price - b.price : sort === 'rating_desc' ? b.rating - a.rating : Number(a.id) - Number(b.id));
    return { data: sorted.slice(offset, offset + limit).map((product) => ({ ...product, availability: product.availability ?? 'in_stock' })), total: filtered.length };
  },
  async findById(id) {
    const product = demoProducts.find(({ id: productId }) => productId === id);
    return product ? { ...product, description: 'Illustrative demo listing for the local discovery preview.', updated_at: '2026-12-11T00:00:00.000Z', availability: product.availability ?? 'in_stock', variants: product.variants ?? [], media: [{ id: `media-${id}`, provider: 'external-demo', url: product.image, alt_text: product.name, media_type: 'image', sort_order: 0, is_primary: true }] } : null;
  },
  async findStoreBySlug(slug) {
    const storeProducts = demoProducts.filter(({ store }) => store.toLowerCase().replaceAll(' ', '-') === slug);
    if (!storeProducts.length) return null;
    const product = storeProducts[0];
    return {
      slug,
      name: product.store,
      city: product.city,
      locality: product.distance,
      seller: product.seller,
      products: storeProducts,
    };
  },
  async listStores({ query, limit, offset }) {
    const stores = [...new Map(demoProducts.filter((product) => !query || `${product.store} ${product.city} ${product.distance} ${product.seller}`.toLowerCase().includes(query.toLowerCase())).map((product) => [product.store, product])).values()];
    return { data: stores.slice(offset, offset + limit).map((product) => ({ slug: product.store.toLowerCase().replaceAll(' ', '-'), name: product.store, city: product.city, locality: product.distance, seller: product.seller, product_count: demoProducts.filter(({ store }) => store === product.store).length })), total: stores.length };
  },
};

const app = createApp(repository);

before(async () => {
  server = app.listen(0, '127.0.0.1');
  await new Promise((resolve) => server.once('listening', resolve));
  baseUrl = `http://127.0.0.1:${server.address().port}`;
});

after(async () => {
  await new Promise((resolve, reject) => server.close((error) => error ? reject(error) : resolve()));
});

async function get(path) {
  const response = await fetch(`${baseUrl}${path}`);
  return { response, body: await response.json() };
}

test('health reports the API and configured data source are ready', async () => {
  const { response, body } = await get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
  assert.equal(body.mode, 'postgresql');
  assert.match(response.headers.get('x-request-id'), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  assert.equal(response.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(response.headers.get('x-frame-options'), 'DENY');
  assert.equal(response.headers.get('referrer-policy'), 'no-referrer');
  assert.equal(response.headers.get('cache-control'), 'no-store');
});

test('liveness reports a running gateway without requiring the database', async () => {
  const { response, body } = await get('/api/live');
  assert.equal(response.status, 200);
  assert.deepEqual(body, {
    status: 'ok',
    service: 'simbiz-api-gateway',
  });
});

test('versioned gateway alias serves the same public health and catalogue routes', async () => {
  const health = await get('/api/v1/health');
  assert.equal(health.response.status, 200);
  const products = await get('/api/v1/products?limit=1');
  assert.equal(products.response.status, 200);
  assert.equal(products.body.data.length, 1);
});

test('preserves only UUID v4 caller request IDs for correlation', async () => {
  const requestId = '11111111-1111-4111-8111-111111111111';
  const response = await fetch(`${baseUrl}/api/health`, {
    headers: { 'X-Request-Id': requestId },
  });
  assert.equal(response.status, 200);
  assert.equal(response.headers.get('x-request-id'), requestId);
});

test('replaces request IDs that are not UUID v4 values', async () => {
  for (const unsafeId of ['+237699123456', '11111111-1111-1111-8111-111111111111']) {
    const response = await fetch(`${baseUrl}/api/health`, {
      headers: { 'X-Request-Id': unsafeId },
    });
    assert.equal(response.status, 200);
    assert.notEqual(response.headers.get('x-request-id'), unsafeId);
    assert.match(response.headers.get('x-request-id'), /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
  }
});

test('categories are derived from the catalogue repository', async () => {
  const { response, body } = await get('/api/categories');
  assert.equal(response.status, 200);
  assert.ok(body.data.includes('All goods'));
  assert.ok(body.data.includes('Fashion'));
});

test('category detail exposes the public attribute schema', async () => {
  const { response, body } = await get('/api/categories/electronics');
  assert.equal(response.status, 200);
  assert.equal(body.data.name, 'Electronics');
  assert.equal(body.data.attribute_schema.type, 'object');
});

test('unknown category detail returns a stable not-found response', async () => {
  const { response, body } = await get('/api/categories/not-a-category');
  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'CATEGORY_NOT_FOUND');
});

test('catalogue supports case-insensitive text search', async () => {
  const { response, body } = await get('/api/products?q=RAFFIA');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 1);
  assert.equal(body.data[0].id, '1');
});

test('product details include category-specific demo attributes', async () => {
  const { response, body } = await get('/api/products/2');
  assert.equal(response.status, 200);
  assert.equal(body.data.attributes.condition, 'new');
  assert.equal(body.data.attributes.warranty_months, 12);
  assert.equal(body.data.description, 'Illustrative demo listing for the local discovery preview.');
  assert.equal(body.data.updated_at, '2026-12-11T00:00:00.000Z');
  assert.equal(body.data.variants.length, 2);
  assert.equal(body.data.variants[0].name, 'Black');
  assert.equal(body.data.media[0].url, demoProducts[1].image);
  assert.equal(body.data.media[0].is_primary, true);
});

test('public product detail emits only category-level view metrics asynchronously', async () => {
  recordedProductViews.length = 0;
  const { response } = await get('/api/products/2');
  assert.equal(response.status, 200);
  await new Promise((resolve) => setImmediate(resolve));
  assert.deepEqual(recordedProductViews, [{ category: 'Electronics' }]);
});

test('public store detail returns the store and published products', async () => {
  const { response, body } = await get('/api/stores/mboa-woven');
  assert.equal(response.status, 200);
  assert.equal(body.data.slug, 'mboa-woven');
  assert.equal(body.data.products.length, 1);
  assert.equal(body.data.products[0].id, '1');
});

test('public store detail emits an anonymous aggregate view metric', async () => {
  recordedStoreViews = 0;
  const { response } = await get('/api/stores/mboa-woven');
  assert.equal(response.status, 200);
  await new Promise((resolve) => setImmediate(resolve));
  assert.equal(recordedStoreViews, 1);
});

test('public store search returns paginated matching stores', async () => {
  const { response, body } = await get('/api/stores?q=tech&limit=1');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 1);
  assert.equal(body.data[0].slug, 'tech-corner-cm');
  assert.equal(body.data[0].product_count, 1);
});

test('unknown store returns a stable not-found response', async () => {
  const { response, body } = await get('/api/stores/not-a-store');
  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'STORE_NOT_FOUND');
});

test('catalogue filters by category and paginates', async () => {
  const { response, body } = await get('/api/products?category=Fashion&limit=1&page=2');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 2);
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0].id, '6');
  assert.equal(body.meta.total_pages, 2);
  assert.equal(body.meta.has_next, false);
});

test('catalogue accepts canonical category slugs', async () => {
  const { response, body } = await get('/api/products?category=home-living');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 2);
  assert.ok(body.data.every(({ category }) => category === 'Home & living'));
});

test('catalogue filters by a category attribute', async () => {
  const { response, body } = await get('/api/products?category=Fashion&attribute=color:blue');
  assert.equal(response.status, 200);
  assert.deepEqual(body.data.map(({ id }) => id), ['6']);
});

test('catalogue reports next-page metadata on the first page', async () => {
  const { response, body } = await get('/api/products?limit=3&page=1');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total_pages, 3);
  assert.equal(body.meta.has_next, true);
});

test('catalogue filters by inclusive price range', async () => {
  const { response, body } = await get('/api/products?minPrice=10000&maxPrice=20000');
  assert.equal(response.status, 200);
  assert.deepEqual(body.data.map(({ id }) => id), ['1', '4', '6']);
  assert.equal(body.meta.total, 3);
});

test('catalogue filters by availability state', async () => {
  const { response, body } = await get('/api/products?availability=in_stock');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 8);
  assert.ok(body.data.every(({ availability }) => availability === 'in_stock'));
});

test('catalogue supports explicit sort modes', async () => {
  const { response, body } = await get('/api/products?sort=price_asc&limit=2');
  assert.equal(response.status, 200);
  assert.deepEqual(body.data.map(({ id }) => id), ['8', '5']);
});

test('invalid sort modes are rejected with a correlated stable error', async () => {
  const { response, body } = await get('/api/products?sort=popular');
  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'INVALID_QUERY');
  assert.equal(body.error.request_id, response.headers.get('x-request-id'));
});

test('invalid availability filters are rejected', async () => {
  const { response, body } = await get('/api/products?availability=unknown');
  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'INVALID_QUERY');
});

test('attribute filters require a category, a safe format, and an explicitly filterable field', async () => {
  const missingCategory = await get('/api/products?attribute=color:blue');
  assert.equal(missingCategory.response.status, 400);
  const invalidFormat = await get('/api/products?category=Fashion&attribute=color=blue');
  assert.equal(invalidFormat.response.status, 400);
  const nonFilterableArray = await get('/api/products?category=Beauty&attribute=ingredients:shea');
  assert.equal(nonFilterableArray.response.status, 400);
  assert.equal(nonFilterableArray.body.error.code, 'INVALID_ATTRIBUTE_FILTER');
});

test('attribute filter values are checked against declared category constraints', async () => {
  const invalidValue = await get('/api/products?category=Electronics&attribute=warranty_months:-1');
  assert.equal(invalidValue.response.status, 400);
  assert.equal(invalidValue.body.error.code, 'INVALID_QUERY');
  assert.equal(invalidValue.body.error.request_id, invalidValue.response.headers.get('x-request-id'));
});

test('invalid price ranges are rejected with a structured error', async () => {
  const { response, body } = await get('/api/products?minPrice=20000&maxPrice=10000');
  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'INVALID_QUERY');
});

test('invalid pagination is rejected with a structured error', async () => {
  const { response, body } = await get('/api/products?limit=0');
  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'INVALID_QUERY');
});

test('unknown product returns a stable correlated not-found response', async () => {
  const { response, body } = await get('/api/products/not-a-product');
  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'PRODUCT_NOT_FOUND');
  assert.equal(body.error.request_id, response.headers.get('x-request-id'));
});

test('gateway publishes OpenAPI for only the implemented routes', async () => {
  const { response, body } = await get('/api/openapi.json');
  assert.equal(response.status, 200);
  assert.equal(body.openapi, '3.0.3');
  assert.deepEqual(Object.keys(body.paths).sort(), ['/categories', '/categories/{slug}', '/health', '/live', '/products', '/products/{id}', '/stores', '/stores/{slug}']);
  assert.equal(body.servers[0].url, '/api/v1');
  assert.equal(body.servers[1].url, '/api');
  assert.equal(body.paths['/products'].get.responses['500'].$ref, '#/components/responses/InternalServerError');
  for (const path of Object.values(body.paths)) {
    assert.deepEqual(path.parameters, [{ $ref: '#/components/parameters/RequestId' }]);
  }
  assert.equal(body.components.parameters.RequestId.name, 'X-Request-Id');
  assert.match(body.components.parameters.RequestId.schema.pattern, /-4\[0-9a-fA-F\]/);
});

test('Swagger UI is served by the same-origin gateway', async () => {
  const response = await fetch(`${baseUrl}/api/docs/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(await response.text(), /Simbiz Vitrigo API Reference/);
});

test('malformed JSON receives a safe client error with request correlation', async () => {
  const response = await fetch(`${baseUrl}/api/v1/products`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: '{"incomplete":',
  });
  const body = await response.json();
  assert.equal(response.status, 400);
  assert.equal(body.error.code, 'INVALID_JSON');
  assert.equal(body.error.request_id, response.headers.get('x-request-id'));
  assert.doesNotMatch(JSON.stringify(body), /incomplete|Unexpected end/);
});

test('unexpected backend errors return generic 500 responses without internal details', async () => {
  const failingApp = createApp({ ...repository, async categories() { throw new Error('private database host detail'); } });
  const failingServer = failingApp.listen(0, '127.0.0.1');
  await new Promise((resolve) => failingServer.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${failingServer.address().port}/api/categories`);
    const body = await response.json();
    assert.equal(response.status, 500);
    assert.equal(body.error.code, 'INTERNAL_SERVER_ERROR');
    assert.equal(body.error.request_id, response.headers.get('x-request-id'));
    assert.doesNotMatch(JSON.stringify(body), /private database host detail/);
  } finally {
    await new Promise((resolve, reject) => failingServer.close((error) => error ? reject(error) : resolve()));
  }
});

test('transient database connection failures return retryable 503 responses', async () => {
  const failure = Object.assign(new Error('private connection detail'), { code: 'ECONNREFUSED' });
  const failingApp = createApp({ ...repository, async categories() { throw failure; } });
  const failingServer = failingApp.listen(0, '127.0.0.1');
  await new Promise((resolve) => failingServer.once('listening', resolve));
  try {
    const response = await fetch(`http://127.0.0.1:${failingServer.address().port}/api/categories`);
    const body = await response.json();
    assert.equal(response.status, 503);
    assert.equal(body.error.code, 'SERVICE_UNAVAILABLE');
    assert.doesNotMatch(JSON.stringify(body), /private connection detail/);
  } finally {
    await new Promise((resolve, reject) => failingServer.close((error) => error ? reject(error) : resolve()));
  }
});

test('unknown gateway routes return a JSON not-found response', async () => {
  const { response, body } = await get('/api/planned-domain-route');
  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'NOT_FOUND');
  assert.equal(body.error.request_id, response.headers.get('x-request-id'));
});
