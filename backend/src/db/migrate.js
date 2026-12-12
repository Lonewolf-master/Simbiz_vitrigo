import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export async function runMigrations(pool, migrationsDir) {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      name TEXT PRIMARY KEY,
      applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
    )
  `);

  const files = (await readdir(migrationsDir)).filter((name) => name.endsWith('.sql')).sort();
  for (const name of files) {
    const alreadyApplied = await pool.query('SELECT 1 FROM schema_migrations WHERE name = $1', [name]);
    if (alreadyApplied.rowCount) {
      console.log(`Skipping applied migration ${name}`);
      continue;
    }

    const client = await pool.connect();
    try {
      await client.query('BEGIN');
      await client.query(await readFile(path.join(migrationsDir, name), 'utf8'));
      await client.query('INSERT INTO schema_migrations (name) VALUES ($1)', [name]);
      await client.query('COMMIT');
      console.log(`Applied migration ${name}`);
    } catch (error) {
      let rollbackError;
      try {
        await client.query('ROLLBACK');
      } catch (failure) {
        rollbackError = failure;
      }
      if (error && typeof error === 'object') {
        error.migrationName = name;
        if (rollbackError) error.rollbackError = rollbackError;
      }
      throw error;
    } finally {
      client.release();
    }
  }
}
