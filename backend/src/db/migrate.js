import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

const MIGRATION_LOCK_KEY = 'simbiz_vitrigo_schema_migrations';

export async function runMigrations(pool, migrationsDir) {
  const client = await pool.connect();
  let lockAcquired = false;
  let primaryError;
  let lockReleaseError;

  try {
    // Serialize migration runners across processes sharing the same PostgreSQL database.
    await client.query('SELECT pg_advisory_lock(hashtext($1), 0)', [MIGRATION_LOCK_KEY]);
    lockAcquired = true;
    await client.query(`
      CREATE TABLE IF NOT EXISTS schema_migrations (
        name TEXT PRIMARY KEY,
        applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
      )
    `);

    const files = (await readdir(migrationsDir))
      .filter((name) => name.endsWith('.sql'))
      .sort();
    for (const name of files) {
      const alreadyApplied = await client.query(
        'SELECT 1 FROM schema_migrations WHERE name = $1',
        [name],
      );
      if (alreadyApplied.rowCount) {
        console.log(`Skipping applied migration ${name}`);
        continue;
      }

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
      }
    }
  } catch (error) {
    primaryError = error;
    throw error;
  } finally {
    if (lockAcquired) {
      try {
        await client.query('SELECT pg_advisory_unlock(hashtext($1), 0)', [MIGRATION_LOCK_KEY]);
      } catch (error) {
        lockReleaseError = error;
      }
    }
    client.release(lockReleaseError);
    if (lockReleaseError) {
      if (primaryError && typeof primaryError === 'object') {
        primaryError.lockReleaseError = lockReleaseError;
      } else {
        throw lockReleaseError;
      }
    }
  }
}
