import { pool } from '../src/db/pool.js';
import { seedDemoCatalogue } from '../src/db/seed-demo.js';

if (process.env.NODE_ENV === 'production' || process.env.ALLOW_DEMO_SEED !== 'true') {
  console.error('Refusing to seed demo records. Use NODE_ENV=development and ALLOW_DEMO_SEED=true in a local environment.');
  process.exit(1);
}

const client = await pool.connect();
try {
  await client.query('BEGIN');
  const summary = await seedDemoCatalogue(client);
  await client.query('COMMIT');
  console.log(`Seeded ${summary.products} synthetic demo products across ${summary.categories} categories. The seeded demo accounts cannot sign in.`);
} catch (error) {
  await client.query('ROLLBACK');
  console.error(`Demo seed failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  client.release();
  await pool.end();
}
