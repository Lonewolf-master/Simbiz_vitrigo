import { demoProducts, slugify } from '../demo/catalogue.js';

export async function seedDemoCatalogue(client) {
  const categoryIds = new Map();
  for (const categoryName of new Set(demoProducts.map(({ category }) => category))) {
    const slug = slugify(categoryName);
    const result = await client.query(
      `INSERT INTO categories (slug, name, is_active)
       VALUES ($1, $2, TRUE)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, is_active = TRUE
       RETURNING id`,
      [slug, categoryName],
    );
    categoryIds.set(categoryName, result.rows[0].id);
  }

  for (const product of demoProducts) {
    const userEmail = product.id === '1' ? 'demo-vendor@simbiz.test' : `sample-${product.id}@simbiz.test`;
    const userResult = await client.query(
      `INSERT INTO users (email, display_name, auth_enabled, is_demo)
       VALUES ($1, $2, FALSE, TRUE)
       ON CONFLICT (email) DO UPDATE SET display_name = EXCLUDED.display_name, is_demo = TRUE
       RETURNING id`,
      [userEmail, product.seller],
    );
    const userId = userResult.rows[0].id;

    const vendorResult = await client.query(
      `INSERT INTO vendor_profiles (user_id, display_name, is_demo)
       VALUES ($1, $2, TRUE)
       ON CONFLICT (user_id) DO UPDATE SET display_name = EXCLUDED.display_name, is_demo = TRUE
       RETURNING id`,
      [userId, product.seller],
    );
    const vendorId = vendorResult.rows[0].id;
    const storeResult = await client.query(
      `INSERT INTO stores (vendor_id, slug, name, city, locality, is_demo)
       VALUES ($1, $2, $3, $4, $5, TRUE)
       ON CONFLICT (slug) DO UPDATE SET name = EXCLUDED.name, city = EXCLUDED.city, locality = EXCLUDED.locality, is_demo = TRUE
       RETURNING id`,
      [vendorId, slugify(product.store), product.store, product.city, product.distance],
    );

    await client.query(
      `INSERT INTO products
         (demo_key, store_id, category_id, name, description, price_amount, currency, image_url, media_provider, media_public_id, tag, demo_rating, demo_review_count, is_published, is_demo)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'external-demo', NULL, $9, $10, $11, TRUE, TRUE)
       ON CONFLICT (demo_key) DO UPDATE SET
         store_id = EXCLUDED.store_id,
         category_id = EXCLUDED.category_id,
         name = EXCLUDED.name,
         description = EXCLUDED.description,
         price_amount = EXCLUDED.price_amount,
         currency = EXCLUDED.currency,
         image_url = EXCLUDED.image_url,
         media_provider = EXCLUDED.media_provider,
         media_public_id = EXCLUDED.media_public_id,
         tag = EXCLUDED.tag,
         demo_rating = EXCLUDED.demo_rating,
         demo_review_count = EXCLUDED.demo_review_count,
         is_published = TRUE,
         is_demo = TRUE,
         updated_at = now()`,
      [product.id, storeResult.rows[0].id, categoryIds.get(product.category), product.name,
        'Illustrative demo listing for the local discovery preview.', product.price, product.currency,
        product.image, product.tag, product.rating, product.reviews],
    );
  }

  return { products: demoProducts.length, categories: categoryIds.size };
}
