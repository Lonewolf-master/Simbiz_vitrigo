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
  assert.equal(migrationRows.rows[0].total, 12);
});

test('initial migration creates the catalogue schema and seed is repeatable', async () => {
  const firstSeed = await seedDemoCatalogue(databasePool);
  const secondSeed = await seedDemoCatalogue(databasePool);
  assert.deepEqual(firstSeed, { products: 8, categories: 6 });
  assert.deepEqual(secondSeed, firstSeed);

  const counts = await database.query(`
    SELECT
      (SELECT count(*)::int FROM products WHERE is_demo = TRUE) AS products,
      (SELECT count(*)::int FROM categories WHERE is_active = TRUE) AS categories,
      (SELECT count(*)::int FROM users WHERE is_demo = TRUE) AS demo_users,
      (SELECT count(*)::int FROM stores WHERE is_demo = TRUE) AS stores
  `);
  assert.deepEqual(counts.rows[0], { products: 8, categories: 6, demo_users: 8, stores: 8 });

  const demoUser = await database.query(
    'SELECT auth_enabled, password_hash FROM users WHERE email = $1',
    ['demo-vendor@simbiz.test'],
  );
  assert.deepEqual(demoUser.rows[0], { auth_enabled: false, password_hash: null });
  const demoMedia = await database.query('SELECT DISTINCT media_provider, media_public_id FROM products');
  assert.deepEqual(demoMedia.rows, [{ media_provider: 'external-demo', media_public_id: null }]);
  const attributes = await database.query(`
    SELECT c.attribute_schema, p.attributes
    FROM products p JOIN categories c ON c.id = p.category_id
    WHERE p.demo_key = '2'
  `);
  assert.equal(attributes.rows[0].attribute_schema.type, 'object');
  assert.equal(attributes.rows[0].attributes.condition, 'new');
});

test('discovery queries enforce category and availability filters with parameterized data', async () => {
  const repository = createCatalogueModel(databasePool);
  assert.ok((await repository.categories()).includes('Fashion'));
  const keywordSearch = await repository.list({ query: 'RAFFIA', category: '', minPrice: null, maxPrice: null, limit: 12, offset: 0 });
  assert.equal(keywordSearch.total, 1);
  assert.equal(keywordSearch.data[0].id, '1');
  assert.equal(keywordSearch.data[0].image_alt_text, 'Handwoven raffia market tote');
  const products = await repository.list({ query: 'headphones', category: 'Electronics', minPrice: 1000, maxPrice: 40000, availability: 'in_stock', sort: 'price_asc', attributeKey: 'brand', attributeValue: 'SoundCore', limit: 10, offset: 0 });
  assert.equal(products.total, 1);
  assert.equal(products.data[0].id, '2');

  const priceRange = await repository.list({ query: '', category: '', minPrice: 5000, maxPrice: 10000, availability: null, sort: 'recommended', attributeKey: null, attributeValue: null, limit: 10, offset: 0 });
  assert.deepEqual(
    priceRange.data.map(({ id }) => id),
    ['5', '8'],
  );
  assert.equal(
    (await repository.findById('2')).name,
    'Everyday wireless headphones',
  );
  assert.equal((await repository.findById('1')).availability, 'in_stock');
  assert.deepEqual(
    (await repository.findById('2')).variants.map(({ name, attributes }) => ({ name, attributes })),
    [
      { name: 'Black', attributes: { color: 'black' } },
      { name: 'White', attributes: { color: 'white' } },
    ],
  );
  await assert.rejects(
    database.query("INSERT INTO products (demo_key, store_id, category_id, name, price_amount, currency, image_url, tag, demo_rating, demo_review_count, availability) SELECT 'invalid-availability', store_id, category_id, 'Invalid', 1, 'XAF', 'https://example.test/image.jpg', 'Demo', 0, 0, 'unknown' FROM products LIMIT 1"),
    /products_availability_allowed/,
  );

  await assert.rejects(
    database.query("INSERT INTO categories (slug, name) VALUES ('', 'Invalid category')"),
    /categories_slug_nonempty/,
  );

  const storeOwners = await database.query(
    'SELECT id, vendor_id FROM stores WHERE is_demo = TRUE ORDER BY slug LIMIT 2',
  );
  await assert.rejects(
    database.query(
      `INSERT INTO stores (vendor_id, parent_store_id, slug, name, city, locality, is_demo)
       VALUES ($1, $2, $3, $4, $5, $6, TRUE)`,
      [storeOwners.rows[0].vendor_id, storeOwners.rows[1].id, 'invalid-child-store', 'Invalid child', 'Yaoundé', 'Demo'],
    ),
    /same vendor/,
  );
});

test('category hierarchy exposes active direct children and rejects cycles', async () => {
  const repository = createCatalogueModel(databasePool);
  await database.query(`
    UPDATE categories child
       SET parent_category_id = parent.id
      FROM categories parent
     WHERE child.slug = 'fashion' AND parent.slug = 'electronics'
  `);
  try {
    const parent = await repository.findCategoryBySlug('electronics');
    assert.deepEqual(parent.subcategories, [{ slug: 'fashion', name: 'Fashion' }]);
    await assert.rejects(
      database.query("UPDATE categories SET parent_category_id = id WHERE slug = 'electronics'"),
      /categories_parent_not_self|cannot contain a cycle/,
    );
    await assert.rejects(
      database.query(`
        UPDATE categories child
           SET parent_category_id = parent.id
          FROM categories parent
         WHERE child.slug = 'electronics' AND parent.slug = 'fashion'
      `),
      /cannot contain a cycle/,
    );
  } finally {
    await database.query("UPDATE categories SET parent_category_id = NULL WHERE slug = 'fashion'");
  }
});

test('discovery metrics store daily category counts without search or identity fields', async () => {
  const repository = createCatalogueModel(databasePool);
  await repository.recordDiscoveryOutcome({ category: 'Fashion', noResults: true });
  await repository.recordDiscoveryOutcome({ category: 'Fashion', noResults: false });
  const metrics = await database.query(
    `SELECT category_slug, discovery_requests, no_result_requests
       FROM discovery_daily_metrics WHERE category_slug = 'fashion'`,
  );
  assert.equal(metrics.rows[0].discovery_requests, 2);
  assert.equal(metrics.rows[0].no_result_requests, 1);
  await repository.recordProductDetailView({ category: 'Fashion' });
  await repository.recordProductDetailView({ category: 'Fashion' });
  const detailMetrics = await database.query(
    `SELECT product_detail_requests FROM discovery_daily_metrics WHERE category_slug = 'fashion'`,
  );
  assert.equal(detailMetrics.rows[0].product_detail_requests, 2);
  await repository.recordStoreDetailView();
  const storeDetailMetrics = await database.query(
    `SELECT store_detail_requests FROM discovery_daily_metrics WHERE category_slug = 'all'`,
  );
  assert.equal(storeDetailMetrics.rows[0].store_detail_requests, 1);
  await database.query(`INSERT INTO categories (slug, name) VALUES (repeat('a', 65), 'Long category')`);
  await repository.recordDiscoveryOutcome({ category: 'Long category', noResults: true });
  const fallbackBucket = await database.query(
    `SELECT discovery_requests FROM discovery_daily_metrics WHERE category_slug = 'other'`,
  );
  assert.equal(fallbackBucket.rows[0].discovery_requests, 1);
  const columns = await database.query(`
    SELECT column_name FROM information_schema.columns
    WHERE table_name = 'discovery_daily_metrics'
  `);
  assert.equal(columns.rows.some(({ column_name }) => /query|user|session|ip|product_id|store_id/i.test(column_name)), false);
  await assert.rejects(
    database.query(`INSERT INTO discovery_daily_metrics (category_slug, discovery_requests) VALUES ('private_label', 1)`),
    /discovery_daily_metrics_category_slug_safe/,
  );
});

test('discovery metric retention archives and purges by configured ages', async () => {
  const repository = createCatalogueModel(databasePool, { archiveAfterYears: 2, deleteAfterYears: 7 });
  await database.query(`
    INSERT INTO discovery_daily_metrics (metric_day, category_slug, discovery_requests, no_result_requests)
    VALUES
      ((CURRENT_DATE - INTERVAL '3 years')::date, 'retention-archive', 4, 1),
      ((CURRENT_DATE - INTERVAL '8 years')::date, 'retention-delete', 4, 1)
  `);
  await repository.maintainDiscoveryMetrics();
  const archived = await database.query(`
    SELECT is_archived, archived_at FROM discovery_daily_metrics WHERE category_slug = 'retention-archive'
  `);
  assert.equal(archived.rows[0].is_archived, true);
  assert.ok(archived.rows[0].archived_at);
  const purged = await database.query(`
    SELECT count(*)::int AS total FROM discovery_daily_metrics WHERE category_slug = 'retention-delete'
  `);
  assert.equal(purged.rows[0].total, 0);
});

test('public store discovery excludes stores with no published products', async () => {
  const repository = createCatalogueModel(databasePool);
  const storeResult = await database.query(`
    SELECT s.id, s.slug FROM stores s
    JOIN products p ON p.store_id = s.id
    WHERE p.is_published = TRUE
    GROUP BY s.id, s.slug
    ORDER BY s.slug LIMIT 1
  `);
  const { id, slug } = storeResult.rows[0];
  await database.query('UPDATE products SET is_published = FALSE WHERE store_id = $1', [id]);
  try {
    assert.equal(await repository.findStoreBySlug(slug), null);
    const stores = await repository.listStores({ query: '', limit: 50, offset: 0 });
    assert.equal(stores.data.some((store) => store.slug === slug), false);
  } finally {
    await database.query('UPDATE products SET is_published = TRUE WHERE store_id = $1', [id]);
  }
});
