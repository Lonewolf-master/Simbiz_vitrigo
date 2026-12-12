import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';

test('responsive shell includes 320px mobile layout and reduced-motion support', async () => {
  const styles = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8');
  assert.match(styles, /@media\s*\(max-width:\s*650px\)/);
  assert.match(styles, /body\s*\{\s*min-width:\s*320px/);
  assert.match(styles, /prefers-reduced-motion:\s*reduce/);
});
