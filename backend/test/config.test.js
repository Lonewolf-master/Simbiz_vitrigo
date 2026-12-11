import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { test } from 'node:test';

function loadConfig(overrides) {
  return spawnSync(process.execPath, ['--input-type=module', '-e', "import './src/config/env.js'"], {
    cwd: new URL('..', import.meta.url),
    env: { ...process.env, ...overrides },
    encoding: 'utf8',
  });
}

test('runtime configuration accepts the local development defaults', () => {
  const result = loadConfig({ PORT: '4001', PG_POOL_MAX: '10', CLOUDINARY_CLOUD_NAME: '', CLOUDINARY_API_KEY: '', CLOUDINARY_API_SECRET: '' });
  assert.equal(result.status, 0);
});

test('runtime configuration rejects invalid ports', () => {
  const result = loadConfig({ PORT: '70000' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /PORT must be an integer/);
});

test('runtime configuration rejects partial Cloudinary credentials', () => {
  const result = loadConfig({ CLOUDINARY_CLOUD_NAME: 'demo-cloud', CLOUDINARY_API_KEY: '', CLOUDINARY_API_SECRET: '' });
  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /Set CLOUDINARY_CLOUD_NAME/);
});
