import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateAttributes } from '../src/domains/catalogue/validation/attribute-validation.js';

const schema = {
  type: 'object',
  required: ['condition'],
  properties: {
    condition: { type: 'string', enum: ['new', 'used'] },
    warranty_months: { type: 'integer', minimum: 0 },
  },
};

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

test('rejects non-object attribute values', () => {
  const result = validateAttributes(['invalid'], schema);
  assert.equal(result.valid, false);
  assert.equal(result.errors[0].path, '$');
});
