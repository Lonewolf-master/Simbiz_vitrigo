import { fileURLToPath } from 'node:url';
import { pool } from '../src/db/pool.js';
import { runMigrations } from '../src/db/migrate.js';
import { safeErrorFields } from '../src/observability/safe-error.js';

const migrationsDir = fileURLToPath(new URL('../db/migrations/', import.meta.url));

try {
  await runMigrations(pool, migrationsDir);
} catch (error) {
  const migrationName = typeof error?.migrationName === 'string'
    && /^\d{4}_[a-z0-9_]+\.sql$/.test(error.migrationName)
    ? error.migrationName
    : undefined;
  console.error(JSON.stringify({
    event: 'database_migration_failed',
    ...(migrationName ? { migration_name: migrationName } : {}),
    ...safeErrorFields(error),
  }));
  process.exitCode = 1;
} finally {
  try {
    await pool.end();
  } catch (error) {
    console.error(JSON.stringify({ event: 'database_pool_close_failed', ...safeErrorFields(error) }));
    process.exitCode = 1;
  }
}
