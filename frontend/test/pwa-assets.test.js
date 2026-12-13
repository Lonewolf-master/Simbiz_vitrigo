import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { test } from 'node:test';

const frontendRoot = resolve(import.meta.dirname, '..');

test('PWA manifest declares the installable shell and available icons', () => {
  const manifest = JSON.parse(readFileSync(resolve(frontendRoot, 'public/manifest.webmanifest'), 'utf8'));
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.start_url, '/');
  assert.equal(manifest.scope, '/');
  assert.ok(manifest.icons.some(({ src, sizes }) => sizes === '192x192' && existsSync(resolve(frontendRoot, 'public', src.slice(1)))));
  assert.ok(manifest.icons.some(({ src, sizes }) => sizes === '512x512' && existsSync(resolve(frontendRoot, 'public', src.slice(1)))));
});

test('the app offers user-controlled activation of a waiting service worker', () => {
  const app = readFileSync(resolve(frontendRoot, 'src/main.jsx'), 'utf8');
  assert.match(app, /registration\.waiting\.postMessage\(\{ type: 'SKIP_WAITING' \}\)/);
  assert.match(app, /A new version is ready/);
  assert.match(app, /controllerchange/);
});

test('service worker caches the shell but bypasses API responses', () => {
  const serviceWorker = readFileSync(resolve(frontendRoot, 'public/sw.js'), 'utf8');
  assert.match(serviceWorker, /SHELL_URLS/);
  assert.match(serviceWorker, /url\.pathname\.startsWith\('\/api\/'\)/);
  assert.match(serviceWorker, /request\.method !== 'GET'/);
  assert.match(serviceWorker, /MAX_RUNTIME_ENTRIES = 80/);
  assert.match(serviceWorker, /CACHEABLE_DESTINATIONS/);
  assert.match(serviceWorker, /request\.destination/);
  assert.match(serviceWorker, /SKIP_WAITING/);
});
