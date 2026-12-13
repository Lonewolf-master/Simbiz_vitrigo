import test from 'node:test';
import assert from 'node:assert/strict';
import { safeErrorFields } from '../src/observability/safe-error.js';

test('safe error context never includes message, stack, or arbitrary error properties', () => {
  const secret = 'customer@example.com Bearer private-token';
  const fields = safeErrorFields(Object.assign(new Error(secret), {
    code: '23505',
    detail: secret,
  }));
  assert.deepEqual(fields, { error_type: 'Error', error_code: '23505' });
  assert.equal(JSON.stringify(fields).includes(secret), false);
});

test('unknown error types and unsafe codes are reduced to safe generic metadata', () => {
  assert.deepEqual(safeErrorFields({
    name: 'CustomerRecordError',
    code: 'secret-customer-value',
    message: 'private data',
  }), { error_type: 'Error' });
  assert.deepEqual(safeErrorFields({ name: 'Error', code: 'ECUSTOMER_PRIVATE_DETAIL' }), { error_type: 'Error' });
  assert.deepEqual(safeErrorFields({ name: 'Error', code: 'EADDRINUSE' }), { error_type: 'Error', error_code: 'EADDRINUSE' });
});
