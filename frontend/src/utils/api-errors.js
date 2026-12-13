import { translate } from './language.js';

const API_ERROR_MESSAGES = Object.freeze({
  INVALID_JSON: 'The request could not be understood. Please try again.',
  REQUEST_TOO_LARGE: 'The request is too large to process.',
  UNSUPPORTED_MEDIA_TYPE: 'This request format is not supported.',
  INVALID_QUERY: 'Check your search and filter values.',
  INVALID_ATTRIBUTE_FILTER: 'That attribute cannot be used as a filter.',
  PRODUCT_NOT_FOUND: 'This product is no longer available.',
  STORE_NOT_FOUND: 'This store is no longer available.',
  CATEGORY_NOT_FOUND: 'This category is no longer available.',
  SERVICE_UNAVAILABLE: 'The catalogue service is temporarily unavailable.',
  INTERNAL_SERVER_ERROR: 'An unexpected error occurred.',
});

export function getApiErrorMessage(language, errorCode) {
  const messageKey = API_ERROR_MESSAGES[errorCode] ?? 'An unexpected error occurred.';
  return translate(language, messageKey);
}
