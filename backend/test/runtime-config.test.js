import test from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, resolve } from 'node:path';

const backendRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function loadConfig(environment = {}) {
  const result = spawnSync(process.execPath, ['--input-type=module', '-e', `
    import { runtimeConfig } from './src/config/env.js';
    process.stdout.write(JSON.stringify(runtimeConfig.discoveryMetricsRetention));
  `], {
    cwd: backendRoot,
    encoding: 'utf8',
    env: {
      PATH: process.env.PATH,
      NODE_ENV: 'test',
      PORT: '4001',
      DATABASE_URL: 'postgresql://test:test@localhost:5432/test',
      PG_POOL_MAX: '10',
      ALLOW_DEMO_SEED: 'false',
      CLOUDINARY_CLOUD_NAME: '',
      CLOUDINARY_API_KEY: '',
      CLOUDINARY_API_SECRET: '',
      ...environment,
    },
  });
  return result;
}

test('discovery retention configuration accepts baseline and bounded overrides', () => {
  const defaults = loadConfig({ DISCOVERY_METRICS_ARCHIVE_AFTER_YEARS: '2', DISCOVERY_METRICS_DELETE_AFTER_YEARS: '7' });
  assert.equal(defaults.status, 0);
  assert.deepEqual(JSON.parse(defaults.stdout), { archiveAfterYears: 2, deleteAfterYears: 7 });
  const custom = loadConfig({ DISCOVERY_METRICS_ARCHIVE_AFTER_YEARS: '3', DISCOVERY_METRICS_DELETE_AFTER_YEARS: '9' });
  assert.equal(custom.status, 0);
  assert.deepEqual(JSON.parse(custom.stdout), { archiveAfterYears: 3, deleteAfterYears: 9 });
});

test('discovery retention configuration rejects invalid and inverted schedules', () => {
  const invalid = loadConfig({ DISCOVERY_METRICS_ARCHIVE_AFTER_YEARS: '0', DISCOVERY_METRICS_DELETE_AFTER_YEARS: '7' });
  assert.notEqual(invalid.status, 0);
  const inverted = loadConfig({ DISCOVERY_METRICS_ARCHIVE_AFTER_YEARS: '7', DISCOVERY_METRICS_DELETE_AFTER_YEARS: '7' });
  assert.notEqual(inverted.status, 0);
});

test('demo seeding configuration accepts only explicit boolean values', () => {
  const invalid = loadConfig({ ALLOW_DEMO_SEED: 'yes' });
  assert.notEqual(invalid.status, 0);
  assert.match(invalid.stderr, /ALLOW_DEMO_SEED must be true or false/);
});

test('production configuration requires an explicit database URL and forbids demo seeding', () => {
  const missingDatabase = loadConfig({ NODE_ENV: 'production', DATABASE_URL: '' });
  assert.notEqual(missingDatabase.status, 0);
  assert.match(missingDatabase.stderr, /DATABASE_URL must be explicitly configured/);

  const demoSeedEnabled = loadConfig({
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://production:secret@db.example.invalid:5432/app',
    ALLOW_DEMO_SEED: 'true',
  });
  assert.notEqual(demoSeedEnabled.status, 0);
  assert.match(demoSeedEnabled.stderr, /ALLOW_DEMO_SEED cannot be enabled/);

  const validProductionConfig = loadConfig({
    NODE_ENV: 'production',
    DATABASE_URL: 'postgresql://production:secret@db.example.invalid:5432/app',
    ALLOW_DEMO_SEED: 'false',
  });
  assert.equal(validProductionConfig.status, 0);
});
