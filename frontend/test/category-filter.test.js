import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getFilterableCategoryAttributes,
  serializeAttributeFilter,
  slugifyCategory,
} from '../src/utils/category-filter.js';

const schema = {
  properties: {
    color: { type: 'string', filterable: true },
    handmade: { type: 'boolean', filterable: true },
    warranty_months: { type: 'integer', minimum: 0, filterable: true },
    ingredients: { type: 'array', filterable: true },
    internal_note: { type: 'string' },
  },
};

test('category names map to the API category slugs', () => {
  assert.equal(slugifyCategory('Home & living'), 'home-living');
  assert.equal(slugifyCategory('Food & pantry'), 'food-pantry');
});

test('only explicitly filterable scalar attributes are exposed', () => {
  assert.deepEqual(getFilterableCategoryAttributes(schema).map(([key]) => key), [
    'color', 'handmade', 'warranty_months',
  ]);
});

test('attribute filter serialization enforces the category schema', () => {
  assert.equal(serializeAttributeFilter('color', 'blue', schema), 'color:blue');
  assert.equal(serializeAttributeFilter('handmade', 'false', schema), 'handmade:false');
  assert.equal(serializeAttributeFilter('warranty_months', '12', schema), 'warranty_months:12');
  assert.equal(serializeAttributeFilter('warranty_months', '-1', schema), '');
  assert.equal(serializeAttributeFilter('warranty_months', '9000', { properties: { warranty_months: { type: 'integer', maximum: 24, filterable: true } } }), '');
  assert.equal(serializeAttributeFilter('warranty_months', '1.5', schema), '');
  assert.equal(serializeAttributeFilter('handmade', 'yes', schema), '');
  assert.equal(serializeAttributeFilter('ingredients', 'moringa', schema), '');
  assert.equal(serializeAttributeFilter('internal_note', 'secret', schema), '');
  assert.equal(serializeAttributeFilter('color', 'blue:green', schema), '');
});

test('attribute filters enforce category enum and text constraints', () => {
  const constrained = { properties: {
    condition: { type: 'string', enum: ['new', 'used'], filterable: true },
    label: { type: 'string', minLength: 2, maxLength: 5, filterable: true },
  } };
  assert.equal(serializeAttributeFilter('condition', 'used', constrained), 'condition:used');
  assert.equal(serializeAttributeFilter('condition', 'unknown', constrained), '');
  assert.equal(serializeAttributeFilter('label', 'longer', constrained), '');
});
