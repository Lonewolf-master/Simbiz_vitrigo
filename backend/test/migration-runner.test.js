import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { runMigrations } from '../src/db/migrate.js';

const migrationsDir = fileURLToPath(new URL('../db/migrations/', import.meta.url));

test('migration failures roll back and retain a safe filename context', async () => {
  const statements = [];
  let released = false;
  const fakePool = {
    async query(statement) {
      statements.push(statement);
      if (statement.includes('SELECT 1 FROM schema_migrations')) return { rowCount: 0, rows: [] };
      return { rowCount: 0, rows: [] };
    },
    async connect() {
      return {
        async query(statement) {
          statements.push(statement);
          if (statement.includes('CREATE TABLE users')) throw Object.assign(new Error('private database detail'), { code: '42P01' });
          return { rowCount: 0, rows: [] };
        },
        release() { released = true; },
      };
    },
  };
  await assert.rejects(runMigrations(fakePool, migrationsDir), (error) => {
    assert.equal(error.migrationName, '0001_initial_catalogue.sql');
    assert.equal(error.code, '42P01');
    assert.equal(error.message, 'private database detail');
    return true;
  });
  assert.ok(statements.includes('SELECT pg_advisory_lock(hashtext($1), 0)'));
  assert.ok(statements.includes('SELECT pg_advisory_unlock(hashtext($1), 0)'));
  assert.ok(statements.includes('ROLLBACK'));
  assert.equal(released, true);
});
