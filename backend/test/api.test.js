import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { createApp } from '../src/app.js';
import { demoProducts } from '../src/demo/catalogue.js';

let server;
let baseUrl;

const repository = {
  async health() { return true; },
  async categories() { return ['All goods', ...new Set(demoProducts.map(({ category }) => category))]; },
  async list({ query, category, minPrice, maxPrice, limit, offset }) {
    const normalizedQuery = query.toLowerCase();
    const filtered = demoProducts.filter((product) => {
      const searchable = `${product.name} ${product.category} ${product.store} ${product.city} ${product.distance}`.toLowerCase();
      return (!category || category.toLowerCase() === 'all goods' || product.category.toLowerCase() === category.toLowerCase())
        && (!normalizedQuery || searchable.includes(normalizedQuery))
        && (minPrice === null || product.price >= minPrice)
        && (maxPrice === null || product.price <= maxPrice);
    });
    return { data: filtered.slice(offset, offset + limit), total: filtered.length };
  },
  async findById(id) { return demoProducts.find(({ id: productId }) => productId === id) ?? null; },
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
});

test('categories are derived from the catalogue repository', async () => {
  const { response, body } = await get('/api/categories');
  assert.equal(response.status, 200);
  assert.ok(body.data.includes('All goods'));
  assert.ok(body.data.includes('Fashion'));
});

test('catalogue supports case-insensitive text search', async () => {
  const { response, body } = await get('/api/products?q=RAFFIA');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 1);
  assert.equal(body.data[0].id, '1');
});

test('catalogue filters by category and paginates', async () => {
  const { response, body } = await get('/api/products?category=Fashion&limit=1&page=2');
  assert.equal(response.status, 200);
  assert.equal(body.meta.total, 2);
  assert.equal(body.data.length, 1);
  assert.equal(body.data[0].id, '6');
});

test('catalogue filters by inclusive price range', async () => {
  const { response, body } = await get('/api/products?minPrice=10000&maxPrice=20000');
  assert.equal(response.status, 200);
  assert.deepEqual(body.data.map(({ id }) => id), ['1', '4', '6']);
  assert.equal(body.meta.total, 3);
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

test('unknown product returns a stable not-found response', async () => {
  const { response, body } = await get('/api/products/not-a-product');
  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'PRODUCT_NOT_FOUND');
});

test('gateway publishes OpenAPI for only the implemented routes', async () => {
  const { response, body } = await get('/api/openapi.json');
  assert.equal(response.status, 200);
  assert.equal(body.openapi, '3.0.3');
  assert.deepEqual(Object.keys(body.paths).sort(), ['/categories', '/health', '/products', '/products/{id}']);
  assert.equal(body.servers[0].url, '/api');
});

test('Swagger UI is served by the same-origin gateway', async () => {
  const response = await fetch(`${baseUrl}/api/docs/`);
  assert.equal(response.status, 200);
  assert.match(response.headers.get('content-type'), /text\/html/);
  assert.match(await response.text(), /Simbiz Vitrigo API Reference/);
});

test('unknown gateway routes return a JSON not-found response', async () => {
  const { response, body } = await get('/api/planned-domain-route');
  assert.equal(response.status, 404);
  assert.equal(body.error.code, 'NOT_FOUND');
});
