import { pool } from '../../../db/pool.js';

const productSelect = `
  SELECT p.demo_key AS id, p.name, c.name AS category, p.price_amount AS price,
         p.currency, s.name AS store, s.city, s.locality AS distance,
         p.demo_rating AS rating, p.demo_review_count AS reviews, p.tag,
         p.image_url AS image, vp.display_name AS seller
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

export function createCatalogueModel(database = pool) {
  return {
    async health() {
      await database.query('SELECT 1');
      return true;
    },

    async categories() {
      const { rows } = await database.query(
        'SELECT name FROM categories WHERE is_active = TRUE ORDER BY name',
      );
      return ['All goods', ...rows.map(({ name }) => name)];
    },

    async list({ query, category, minPrice, maxPrice, limit, offset }) {
      const conditions = ['p.is_published = TRUE', 'c.is_active = TRUE'];
      const values = [];
      const add = (value) => {
        values.push(value);
        return `$${values.length}`;
      };

      if (category && category.toLocaleLowerCase() !== 'all goods') {
        conditions.push(`lower(c.name) = lower(${add(category)})`);
      }
      if (minPrice !== null)
        conditions.push(`p.price_amount >= ${add(minPrice)}`);
      if (maxPrice !== null)
        conditions.push(`p.price_amount <= ${add(maxPrice)}`);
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
      const result = await database.query(
        `${productSelect.replace('WHERE p.is_published = TRUE', `WHERE ${conditions.join(' AND ')}`)} ORDER BY p.created_at, p.id LIMIT ${limitParam} OFFSET ${offsetParam}`,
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
      return result.rows[0] ? toProduct(result.rows[0]) : null;
    },
  };
}

export const catalogueModel = createCatalogueModel();
