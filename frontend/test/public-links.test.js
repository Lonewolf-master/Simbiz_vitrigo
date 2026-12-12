import test from 'node:test';
import assert from 'node:assert/strict';
import { createProductUrl, createStoreUrl, parseProductIdFromUrl, parseStoreSlugFromUrl, sharePublicUrl } from '../src/utils/public-links.js';

test('public product links retain harmless query context and replace store context', () => {
  const url = createProductUrl('product_23', 'https://market.example/?q=raffia&store=mboa');
  assert.equal(url, 'https://market.example/?q=raffia&product=product_23');
  assert.equal(parseProductIdFromUrl(url), 'product_23');
});

test('public store links are addressable and mutually exclusive with product links', () => {
  const url = createStoreUrl('mboa-woven', 'https://market.example/?q=raffia&product=2');
  assert.equal(url, 'https://market.example/?q=raffia&store=mboa-woven');
  assert.equal(parseStoreSlugFromUrl(url), 'mboa-woven');
  assert.equal(parseStoreSlugFromUrl('https://market.example/?store=bad%2Fslug'), null);
  assert.throws(() => createStoreUrl('../settings', 'https://market.example/'), /valid store slug/);
});

test('product link parser rejects missing and malformed identifiers', () => {
  assert.equal(parseProductIdFromUrl('https://market.example/'), null);
  assert.equal(parseProductIdFromUrl('https://market.example/?product=bad%2Fid'), null);
  assert.throws(() => createProductUrl('../admin', 'https://market.example/'), /valid product identifier/);
});

test('public sharing uses the platform share sheet before clipboard fallback', async () => {
  const shared = [];
  const navigatorWithShare = {
    async share(payload) { shared.push(payload); },
    clipboard: { async writeText() { throw new Error('Share sheet should take precedence'); } },
  };
  assert.equal(await sharePublicUrl('https://market.example/?product=2', navigatorWithShare), 'shared');
  assert.deepEqual(shared, [{ url: 'https://market.example/?product=2' }]);
});

test('public sharing copies when native sharing is unavailable', async () => {
  let copied = '';
  const browserNavigator = { clipboard: { async writeText(value) { copied = value; } } };
  assert.equal(await sharePublicUrl('https://market.example/?product=3', browserNavigator), 'copied');
  assert.equal(copied, 'https://market.example/?product=3');
  assert.equal(await sharePublicUrl('https://market.example/?product=3', {}), 'unavailable');
});
