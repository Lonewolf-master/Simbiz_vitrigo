import { pool } from '../../../db/pool.js';
import { runtimeConfig } from '../../../config/env.js';

const productSelect = `
  SELECT p.demo_key AS id, p.name, p.description, c.name AS category, p.price_amount AS price,
         p.currency, s.name AS store, s.slug AS store_slug, s.city, s.locality AS distance,
         p.demo_rating AS rating, p.demo_review_count AS reviews, p.tag, p.availability,
         COALESCE((SELECT pm.alt_text FROM product_media pm
                    WHERE pm.product_id = p.id
                    ORDER BY pm.is_primary DESC, pm.sort_order, pm.id LIMIT 1), p.name) AS image_alt_text,
         p.image_url AS image, p.attributes, p.updated_at, vp.display_name AS seller
    FROM products p
    JOIN categories c ON c.id = p.category_id AND c.is_active = TRUE
    JOIN stores s ON s.id = p.store_id
    JOIN vendor_profiles vp ON vp.id = s.vendor_id
   WHERE p.is_published = TRUE`;

const toProduct = (row) => ({
  ...row,
  id: String(row.id),
  price: Number(row.price),
  rating: Number(row.rating),
  reviews: Number(row.reviews),
});

const toVariant = (row) => ({
  id: String(row.id),
  sku: row.sku,
  name: row.name,
  attributes: row.attributes,
  price: row.price === null ? null : Number(row.price),
  currency: row.currency,
});

async function resolveMetricCategorySlug(database, category) {
  if (!category || category.toLowerCase() === 'all goods') return 'all';
  const categoryResult = await database.query(
    `SELECT slug FROM categories
      WHERE lower(name) = lower($1) OR lower(slug) = lower($1)
      LIMIT 1`,
    [category],
  );
  const candidateSlug = categoryResult.rows[0]?.slug;
  return typeof candidateSlug === 'string'
    && candidateSlug.length <= 64
    && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(candidateSlug)
    ? candidateSlug
    : 'other';
}

export function createCatalogueModel(database = pool, retention = runtimeConfig.discoveryMetricsRetention) {
  return {
    async health() {
      await database.query('SELECT 1');
      return true;
    },

    async maintainDiscoveryMetrics() {
      await database.query(
        `UPDATE discovery_daily_metrics
            SET is_archived = TRUE, archived_at = CURRENT_DATE
          WHERE is_archived = FALSE
            AND metric_day < CURRENT_DATE - ($1::integer * INTERVAL '1 year')`,
        [retention.archiveAfterYears],
      );
      await database.query(
        `DELETE FROM discovery_daily_metrics
          WHERE metric_day < CURRENT_DATE - ($1::integer * INTERVAL '1 year')`,
        [retention.deleteAfterYears],
      );
    },

    async categories() {
      const { rows } = await database.query(
        'SELECT name FROM categories WHERE is_active = TRUE ORDER BY name',
      );
      return ['All goods', ...rows.map(({ name }) => name)];
    },

    async findCategoryBySlug(slug) {
      const result = await database.query(
        `SELECT category.slug, category.name, category.attribute_schema,
                parent.slug AS parent_slug, parent.name AS parent_name
           FROM categories category
           LEFT JOIN categories parent ON parent.id = category.parent_category_id AND parent.is_active = TRUE
          WHERE category.slug = $1 AND category.is_active = TRUE
          LIMIT 1`,
        [slug],
      );
      const category = result.rows[0];
      if (!category) return null;
      const children = await database.query(
        `SELECT slug, name FROM categories
          WHERE parent_category_id = (SELECT id FROM categories WHERE slug = $1)
            AND is_active = TRUE
          ORDER BY name, slug`,
        [slug],
      );
      return { ...category, subcategories: children.rows };
    },

    async findCategoryFilterSchema(nameOrSlug) {
      const result = await database.query(
        `SELECT attribute_schema
           FROM categories
          WHERE (lower(name) = lower($1) OR lower(slug) = lower($1))
            AND is_active = TRUE
          LIMIT 1`,
        [nameOrSlug],
      );
      return result.rows[0]?.attribute_schema ?? null;
    }, 

    async recordDiscoveryOutcome({ category, noResults }) {
      const categorySlug = await resolveMetricCategorySlug(database, category);
      await database.query(
        `INSERT INTO discovery_daily_metrics (category_slug, discovery_requests, no_result_requests)
         VALUES ($1, 1, $2)
         ON CONFLICT (metric_day, category_slug)
         DO UPDATE SET discovery_requests = discovery_daily_metrics.discovery_requests + 1,
                       no_result_requests = discovery_daily_metrics.no_result_requests + EXCLUDED.no_result_requests`,
        [categorySlug, noResults ? 1 : 0],
      );
    },

    async recordProductDetailView({ category }) {
      const categorySlug = await resolveMetricCategorySlug(database, category);
      await database.query(
        `INSERT INTO discovery_daily_metrics (category_slug, product_detail_requests)
         VALUES ($1, 1)
         ON CONFLICT (metric_day, category_slug)
         DO UPDATE SET product_detail_requests = discovery_daily_metrics.product_detail_requests + 1`,
        [categorySlug],
      );
    },

    async recordStoreDetailView() {
      await database.query(
        `INSERT INTO discovery_daily_metrics (category_slug, store_detail_requests)
         VALUES ('all', 1)
         ON CONFLICT (metric_day, category_slug)
         DO UPDATE SET store_detail_requests = discovery_daily_metrics.store_detail_requests + 1`,
      );
    },

    async list({ query, category, minPrice, maxPrice, availability, sort = 'recommended', attributeKey, attributeValue, limit, offset }) {
      const conditions = ['p.is_published = TRUE', 'c.is_active = TRUE'];
      const values = [];
      const add = (value) => {
        values.push(value);
        return `$${values.length}`;
      };

      if (category && category.toLocaleLowerCase() !== 'all goods') {
        const categoryParam = add(category);
        conditions.push(`(lower(c.name) = lower(${categoryParam}) OR lower(c.slug) = lower(${categoryParam}))`);
      }
      if (minPrice !== null)
        conditions.push(`p.price_amount >= ${add(minPrice)}`);
      if (maxPrice !== null)
        conditions.push(`p.price_amount <= ${add(maxPrice)}`);
      if (availability)
        conditions.push(`p.availability = ${add(availability)}`);
      if (attributeKey && attributeValue)
        conditions.push(`p.attributes ->> ${add(attributeKey)} = ${add(attributeValue)}`);
      if (query) {
        const pattern = `%${query.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;
        const placeholder = add(pattern);
        conditions.push(
          `lower(concat_ws(' ', p.name, p.description, c.name, s.name, s.city, s.locality)) LIKE lower(${placeholder}) ESCAPE '\\'`,
        );
      }

      const from = `FROM products p JOIN categories c ON c.id = p.category_id JOIN stores s ON s.id = p.store_id JOIN vendor_profiles vp ON vp.id = s.vendor_id WHERE ${conditions.join(' AND ')}`;
      const countResult = await database.query(
        `SELECT count(*)::int AS total ${from}`,
        values,
      );
      const limitParam = add(limit);
      const offsetParam = add(offset);
      const orderBy = {
        recommended: 'p.created_at, p.id',
        price_asc: 'p.price_amount, p.id',
        rating_desc: 'p.demo_rating DESC, p.id',
      }[sort] ?? 'p.created_at, p.id';
      const result = await database.query(
        `${productSelect.replace('WHERE p.is_published = TRUE', `WHERE ${conditions.join(' AND ')}`)} ORDER BY ${orderBy} LIMIT ${limitParam} OFFSET ${offsetParam}`,
        values,
      );
      return {
        data: result.rows.map(toProduct),
        total: countResult.rows[0].total,
      };
    },

    async findById(id) {
      const result = await database.query(
        `${productSelect} AND p.demo_key = $1 LIMIT 1`,
        [id],
      );
      if (!result.rows[0]) return null;
      const product = toProduct(result.rows[0]);
      const variants = await database.query(
        `SELECT v.id, v.sku, v.name, v.attributes, v.price_amount AS price, v.currency
           FROM product_variants v
           JOIN products p ON p.id = v.product_id
          WHERE p.demo_key = $1 AND v.is_active = TRUE
          ORDER BY v.name, v.id`,
        [id],
      );
      const media = await database.query(
        `SELECT id, provider, url, alt_text, media_type, sort_order, is_primary
           FROM product_media
          WHERE product_id = (SELECT id FROM products WHERE demo_key = $1)
          ORDER BY sort_order, id`,
        [id],
      );
      return { ...product, variants: variants.rows.map(toVariant), media: media.rows.map((item) => ({ ...item, id: String(item.id) })) };
    },

    async listStores({ query, limit, offset }) {
      const values = [];
      const conditions = ['p.is_published = TRUE', 'c.is_active = TRUE'];
      const add = (value) => { values.push(value); return `$${values.length}`; };
      if (query) {
        const pattern = `%${query.replace(/[\\%_]/g, (character) => `\\${character}`)}%`;
        conditions.push(`lower(concat_ws(' ', s.name, s.city, s.locality, vp.display_name)) LIKE lower(${add(pattern)}) ESCAPE '\\'`);
      }
      const from = `FROM stores s JOIN vendor_profiles vp ON vp.id = s.vendor_id JOIN products p ON p.store_id = s.id JOIN categories c ON c.id = p.category_id WHERE ${conditions.join(' AND ')}`;
      const countResult = await database.query(`SELECT count(DISTINCT s.id)::int AS total ${from}`, values);
      const limitParam = add(limit);
      const offsetParam = add(offset);
      const result = await database.query(
        `SELECT s.slug, s.name, s.city, s.locality, vp.display_name AS seller, count(DISTINCT p.id)::int AS product_count
           ${from} GROUP BY s.id, s.slug, s.name, s.city, s.locality, vp.display_name
           ORDER BY s.name, s.id LIMIT ${limitParam} OFFSET ${offsetParam}`,
        values,
      );
      return { data: result.rows, total: countResult.rows[0].total };
    },

    async findStoreBySlug(slug) {
      const storeResult = await database.query(
        `SELECT s.slug, s.name, s.city, s.locality, vp.display_name AS seller
           FROM stores s
           JOIN vendor_profiles vp ON vp.id = s.vendor_id
          WHERE s.slug = $1
            AND EXISTS (
              SELECT 1 FROM products visible_product
              JOIN categories visible_category ON visible_category.id = visible_product.category_id
              WHERE visible_product.store_id = s.id
                AND visible_product.is_published = TRUE
                AND visible_category.is_active = TRUE
            )
          LIMIT 1`,
        [slug],
      );
      if (!storeResult.rows[0]) return null;
      const productsResult = await database.query(
        `${productSelect} AND s.slug = $1 ORDER BY p.created_at, p.id`,
        [slug],
      );
      return {
        ...storeResult.rows[0],
        products: productsResult.rows.map(toProduct),
      };
    },
  };
}

export const catalogueModel = createCatalogueModel();
