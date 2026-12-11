import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { after, before, test } from 'node:test';
import { PGlite } from '@electric-sql/pglite';
import { seedDemoCatalogue } from '../src/db/seed-demo.js';
import { createCatalogueModel } from '../src/domains/catalogue/models/catalogue-model.js';
import { runMigrations } from '../src/db/migrate.js';

const database = new PGlite();

const migrationsDir = fileURLToPath(
  new URL('../db/migrations/', import.meta.url),
);
const adaptResult = (result) => ({
  ...result,
  rowCount: result.rowCount ?? result.rows.length,
});
async function queryDatabase(...args) {
  if (args.length === 1 && args[0].includes(';')) {
    await database.exec(args[0]);
    return { rows: [], rowCount: 0 };
  }
  return adaptResult(await database.query(...args));
}
const databasePool = {
  query: queryDatabase,
  async connect() {
    return { query: queryDatabase, release() {} };
  },
};

before(async () => {
  await runMigrations(databasePool, migrationsDir);
  await runMigrations(databasePool, migrationsDir);
});

after(async () => {
  await database.close();
});

test('pilot/core migration creates bounded-context tables without exposing unimplemented APIs', async () => {
  const schema = await database.query(`
    SELECT table_name FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name IN (
      'product_variants', 'product_media', 'user_follows', 'saved_products', 'product_likes', 'product_reviews'
    ) ORDER BY table_name
  `);
  assert.deepEqual(
    schema.rows.map(({ table_name }) => table_name),
    [
      'product_likes',
      'product_media',
      'product_reviews',
      'product_variants',
      'saved_products',
      'user_follows',
    ],
  );
  const migrationRows = await database.query(
    'SELECT count(*)::int AS total FROM schema_migrations',
  );
  assert.equal(migrationRows.rows[0].total, 2);
});

test('initial migration creates the catalogue schema and seed is repeatable', async () => {
  const first = await seedDemoCatalogue(database);
  const second = await seedDemoCatalogue(database);
  assert.equal(first.products, 8);
  assert.equal(first.categories, 6);
  assert.equal(second.products, 8);

  const counts = await database.query(`
    SELECT
      (SELECT count(*)::int FROM products WHERE is_demo = TRUE) AS products,
      (SELECT count(*)::int FROM categories WHERE is_active = TRUE) AS categories,
      (SELECT count(*)::int FROM users WHERE is_demo = TRUE) AS demo_users,
      (SELECT count(*)::int FROM stores WHERE is_demo = TRUE) AS stores
  `);
  assert.deepEqual(counts.rows[0], {
    products: 8,
    categories: 6,
    demo_users: 8,
    stores: 8,
  });

  const demoUser = await database.query(
    'SELECT auth_enabled, password_hash FROM users WHERE email = $1',
    ['demo-vendor@simbiz.test'],
  );
  assert.deepEqual(demoUser.rows[0], {
    auth_enabled: false,
    password_hash: null,
  });
  const demoMedia = await database.query(
    'SELECT DISTINCT media_provider, media_public_id FROM products',
  );
  assert.deepEqual(demoMedia.rows, [
    { media_provider: 'external-demo', media_public_id: null },
  ]);

  const repository = createCatalogueModel(database);
  assert.ok((await repository.categories()).includes('Fashion'));
  const search = await repository.list({
    query: 'RAFFIA',
    category: '',
    minPrice: null,
    maxPrice: null,
    limit: 12,
    offset: 0,
  });
  assert.equal(search.total, 1);
  assert.equal(search.data[0].id, '1');
  const priceRange = await repository.list({
    query: '',
    category: '',
    minPrice: 10000,
    maxPrice: 20000,
    limit: 12,
    offset: 0,
  });
  assert.deepEqual(
    priceRange.data.map(({ id }) => id),
    ['1', '4', '6'],
  );
  assert.equal(
    (await repository.findById('2')).name,
    'Everyday wireless headphones',
  );
});
