import assert from 'node:assert/strict';
import test from 'node:test';
import { isValidPriceRange } from '../src/utils/price-range.js';

test('accepts blank bounds and whole-number ranges', () => {
  assert.equal(isValidPriceRange('', ''), true);
  assert.equal(isValidPriceRange('10000', ''), true);
  assert.equal(isValidPriceRange('', '20000'), true);
  assert.equal(isValidPriceRange('10000', '20000'), true);
  assert.equal(isValidPriceRange('0', '0'), true);
});

test('rejects decimals, non-numeric values, and unsafe integers', () => {
  assert.equal(isValidPriceRange('10.5', '20'), false);
  assert.equal(isValidPriceRange('abc', ''), false);
  assert.equal(isValidPriceRange('9007199254740992', ''), false);
});

test('rejects a minimum greater than the maximum', () => {
  assert.equal(isValidPriceRange('20001', '20000'), false);
});
