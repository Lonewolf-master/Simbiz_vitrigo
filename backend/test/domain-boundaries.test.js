import test from 'node:test';
import assert from 'node:assert/strict';
import { readdir, readFile } from 'node:fs/promises';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const backendRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const domainsRoot = resolve(backendRoot, 'src/domains');

async function findJavaScriptFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(entries.map(async (entry) => {
    const fullPath = resolve(directory, entry.name);
    if (entry.isDirectory()) return findJavaScriptFiles(fullPath);
    return entry.isFile() && entry.name.endsWith('.js') ? [fullPath] : [];
  }));
  return nested.flat();
}

test('domain modules do not import another domain implementation directly', async () => {
  const files = await findJavaScriptFiles(domainsRoot);
  const violations = [];
  for (const file of files) {
    const source = await readFile(file, 'utf8');
    const ownDomain = relative(domainsRoot, file).split(sep)[0];
    for (const match of source.matchAll(/(?:from\s*|import\s*(?:\(\s*)?)['"]([^'"]+)['"]/g)) {
      const specifier = match[1];
      if (!specifier.startsWith('.')) continue;
      const resolved = resolve(dirname(file), specifier);
      const importedPath = relative(domainsRoot, resolved);
      const importedDomain = importedPath.split(sep)[0];
      if (importedPath !== '..' && importedDomain !== ownDomain && !importedPath.startsWith(`..${sep}`)) {
        violations.push(`${relative(backendRoot, file)} imports ${specifier} from domain ${importedDomain}`);
      }
    }
  }
  assert.deepEqual(violations, []);
});
