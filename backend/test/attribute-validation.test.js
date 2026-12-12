import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateAttributeFilterValue, validateAttributes } from '../src/domains/catalogue/validation/attribute-validation.js';

const schema = {
  type: 'object',
  required: ['condition'],
  properties: {
    condition: { type: 'string', enum: ['new', 'used'] },
    warranty_months: { type: 'integer', minimum: 0 },
  },
};

test('attribute filter values obey schema type, bounds, and enum constraints', () => {
  assert.equal(validateAttributeFilterValue('-1', { type: 'integer', minimum: 0, filterable: true }), false);
  assert.equal(validateAttributeFilterValue('25', { type: 'integer', maximum: 24, filterable: true }), false);
  assert.equal(validateAttributeFilterValue('01', { type: 'integer', filterable: true }), false);
  assert.equal(validateAttributeFilterValue('false', { type: 'boolean', filterable: true }), true);
  assert.equal(validateAttributeFilterValue('yes', { type: 'boolean', filterable: true }), false);
  assert.equal(validateAttributeFilterValue('used', { type: 'string', enum: ['new', 'used'], filterable: true }), true);
  assert.equal(validateAttributeFilterValue('service', { type: 'string', enum: ['new', 'used'], filterable: true }), false);
});

test('accepts valid category attributes', () => {
  assert.deepEqual(validateAttributes({ condition: 'new', warranty_months: 12 }, schema), {
    valid: true,
    errors: [],
  });
});

test('rejects missing, incorrectly typed, and disallowed attributes', () => {
  const result = validateAttributes({ warranty_months: -1 }, schema);
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.map(({ path }) => path), ['condition', 'warranty_months']);
});

test('rejects unknown attributes and invalid collection or text bounds', () => {
  const boundedSchema = {
    type: 'object',
    properties: {
      label: { type: 'string', minLength: 2, maxLength: 8 },
      tags: { type: 'array', maxItems: 1, items: { type: 'string' } },
    },
  };
  const result = validateAttributes({ label: 'x', tags: ['one', 'two'], surprise: true }, boundedSchema);
  assert.equal(result.valid, false);
  assert.deepEqual(result.errors.map(({ path }) => path), ['label', 'tags', 'surprise']);
});

test('rejects unsupported schemas rather than silently accepting values', () => {
  const result = validateAttributes({ anything: true }, { type: 'object', properties: { anything: {} } });
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].path, '$schema');
});

test('rejects malformed schema bounds before validating attribute values', () => {
  const result = validateAttributes({ label: 'ok' }, {
    type: 'object',
    properties: { label: { type: 'string', minLength: -1 } },
  });
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].path, '$schema');
});

test('rejects non-object attribute values', () => {
  const result = validateAttributes(['invalid'], schema);
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].path, '$');
});
