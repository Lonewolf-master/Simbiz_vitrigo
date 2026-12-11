import assert from 'node:assert/strict';
import { after, before, test } from 'node:test';
import { app } from '../src/app.js';

let server;
let baseUrl;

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

test('health reports the API service is ready', async () => {
  const { response, body } = await get('/api/health');
  assert.equal(response.status, 200);
  assert.equal(body.status, 'ok');
});

test('categories are derived from the catalogue', async () => {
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
