import test from 'node:test';
import assert from 'node:assert/strict';
import { getApiErrorMessage } from '../src/utils/api-errors.js';

test('known API errors use localized user-safe messages', () => {
  assert.equal(getApiErrorMessage('fr', 'INVALID_ATTRIBUTE_FILTER'), 'Cet attribut ne peut pas être utilisé comme filtre.');
  assert.equal(getApiErrorMessage('en', 'PRODUCT_NOT_FOUND'), 'This product is no longer available.');
  assert.equal(getApiErrorMessage('fr', 'INVALID_JSON'), 'La requête n’a pas pu être comprise. Veuillez réessayer.');
  assert.equal(getApiErrorMessage('fr', 'INTERNAL_SERVER_ERROR'), 'Une erreur inattendue s’est produite.');
});

test('unknown or missing API error codes do not expose backend details', () => {
  assert.equal(getApiErrorMessage('fr', 'DATABASE_DRIVER_PRIVATE_DETAIL'), 'Une erreur inattendue s’est produite.');
  assert.equal(getApiErrorMessage('en', undefined), 'An unexpected error occurred.');
});
