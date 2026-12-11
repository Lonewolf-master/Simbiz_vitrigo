import { fileURLToPath } from 'node:url';
import { pool } from '../src/db/pool.js';
import { runMigrations } from '../src/db/migrate.js';

const migrationsDir = fileURLToPath(new URL('../db/migrations/', import.meta.url));

try {
  await runMigrations(pool, migrationsDir);
} catch (error) {
  console.error(`Database migration failed: ${error.message}`);
  process.exitCode = 1;
} finally {
  await pool.end();
}
