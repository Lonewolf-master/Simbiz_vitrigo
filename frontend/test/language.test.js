import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import {
  DEFAULT_LANGUAGE,
  LANGUAGE_STORAGE_KEY,
  normalizeLanguage,
  readSavedLanguage,
  translate,
  writeSavedLanguage,
} from '../src/utils/language.js';

function memoryStorage(initial = {}) {
  const values = new Map(Object.entries(initial));
  return {
    getItem(key) { return values.get(key) ?? null; },
    setItem(key, value) { values.set(key, value); },
  };
}

test('language preference is restricted to English and French', () => {
  assert.equal(normalizeLanguage('fr'), 'fr');
  assert.equal(normalizeLanguage('en'), 'en');
  assert.equal(normalizeLanguage('sw'), DEFAULT_LANGUAGE);
  assert.equal(normalizeLanguage(null), DEFAULT_LANGUAGE);
});

test('saved language preference reads, defaults, and survives writes', () => {
  const storage = memoryStorage({ [LANGUAGE_STORAGE_KEY]: 'fr' });
  assert.equal(readSavedLanguage(storage), 'fr');
  assert.equal(writeSavedLanguage('en', storage), 'en');
  assert.equal(readSavedLanguage(storage), 'en');
  assert.equal(readSavedLanguage(memoryStorage()), DEFAULT_LANGUAGE);
});

test('French strings are translated and missing translations fail visibly', () => {
  assert.equal(translate('fr', 'Explore'), 'Explorer');
  assert.equal(translate('en', 'Explore'), 'Explore');
  assert.throws(() => translate('fr', 'Unreviewed text'), /Missing fr translation/);
});

test('unavailable browser storage does not break language selection', () => {
  const storage = {
    getItem() { throw new Error('Storage disabled'); },
    setItem() { throw new Error('Storage disabled'); },
  };
  assert.equal(readSavedLanguage(storage), DEFAULT_LANGUAGE);
  assert.equal(writeSavedLanguage('fr', storage), 'fr');
});

test('every literal and known dynamic UI translation key has French copy', async () => {
  const source = await readFile(new URL('../src/main.jsx', import.meta.url), 'utf8');
  const literalKeys = [...source.matchAll(/\bt\('([^']+)'\)/g)].map(([, key]) => key);
  const dynamicKeys = [
    'All goods', 'Electronics', 'Fashion', 'Home & living', 'Food & pantry', 'Beauty', 'Handmade',
    'Recommended', 'Price: low to high', 'Top rated', 'Available from vendor',
    'Currently unavailable', 'Available for pre-order', 'No longer listed by vendor',
    'Availability not provided', 'Brand', 'Condition', 'Warranty months', 'Size', 'Color',
    'Material', 'Finish', 'Unit', 'Origin', 'Freshness', 'Volume (ml)', 'Handmade',
    'Any attribute', 'Any value', 'Value', 'Yes', 'No', 'Filter by',
    'The request could not be understood. Please try again.', 'The request is too large to process.',
    'This request format is not supported.', 'Check your search and filter values.',
    'That attribute cannot be used as a filter.',
    'This product is no longer available.', 'This store is no longer available.',
    'This category is no longer available.', 'The catalogue service is temporarily unavailable.',
    'An unexpected error occurred.',
  ];
  for (const key of new Set([...literalKeys, ...dynamicKeys])) {
    assert.doesNotThrow(() => translate('fr', key), `Missing French translation for ${key}`);
  }
});
