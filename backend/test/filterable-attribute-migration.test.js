import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { PGlite } from '@electric-sql/pglite';

test('category filterability migration marks only the intended scalar fields', async () => {
  const database = new PGlite();
  try {
    await database.exec(`
      CREATE TABLE categories (slug TEXT PRIMARY KEY, attribute_schema JSONB NOT NULL);
      INSERT INTO categories (slug, attribute_schema) VALUES
        ('electronics', '{"type":"object","properties":{"brand":{"type":"string"},"condition":{"type":"string"},"warranty_months":{"type":"integer"}}}'),
        ('beauty', '{"type":"object","properties":{"ingredients":{"type":"array"},"size_ml":{"type":"integer"}}}');
    `);
    const migration = await readFile(new URL('../db/migrations/0007_filterable_category_attributes.sql', import.meta.url), 'utf8');
    await database.exec(migration);
    const result = await database.query(`
      SELECT slug, attribute_schema FROM categories ORDER BY slug
    `);
    const beauty = result.rows.find(({ slug }) => slug === 'beauty').attribute_schema;
    const electronics = result.rows.find(({ slug }) => slug === 'electronics').attribute_schema;
    assert.equal(electronics.properties.brand.filterable, true);
    assert.equal(electronics.properties.condition.filterable, true);
    assert.equal(electronics.properties.warranty_months.filterable, true);
    assert.equal(beauty.properties.size_ml.filterable, true);
    assert.equal(beauty.properties.ingredients.filterable, undefined);
  } finally {
    await database.close();
  }
});
