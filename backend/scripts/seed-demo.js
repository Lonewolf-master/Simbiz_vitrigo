import { pool } from '../src/db/pool.js';
import { seedDemoCatalogue } from '../src/db/seed-demo.js';
import { safeErrorFields } from '../src/observability/safe-error.js';

if (process.env.NODE_ENV === 'production' || process.env.ALLOW_DEMO_SEED !== 'true') {
  console.error('Refusing to seed demo records. Use NODE_ENV=development and ALLOW_DEMO_SEED=true in a local environment.');
  process.exit(1);
}

let client;
try {
  client = await pool.connect();
  await client.query('BEGIN');
  const summary = await seedDemoCatalogue(client);
  await client.query('COMMIT');
  console.log(`Seeded ${summary.products} synthetic demo products across ${summary.categories} categories. The seeded demo accounts cannot sign in.`);
} catch (error) {
  if (client) {
    try {
      await client.query('ROLLBACK');
    } catch (rollbackError) {
      console.error(JSON.stringify({ event: 'demo_seed_rollback_failed', ...safeErrorFields(rollbackError) }));
    }
  }
  console.error(JSON.stringify({ event: 'demo_seed_failed', ...safeErrorFields(error) }));
  process.exitCode = 1;
} finally {
  client?.release();
  try {
    await pool.end();
  } catch (error) {
    console.error(JSON.stringify({ event: 'database_pool_close_failed', ...safeErrorFields(error) }));
    process.exitCode = 1;
  }
}
