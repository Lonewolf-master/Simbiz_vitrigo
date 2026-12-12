const SAFE_ERROR_TYPES = new Set([
  'Error',
  'TypeError',
  'RangeError',
  'SyntaxError',
  'ReferenceError',
  'URIError',
]);

export function safeErrorFields(error) {
  const errorType = SAFE_ERROR_TYPES.has(error?.name) ? error.name : 'Error';
  const rawCode = typeof error?.code === 'string' ? error.code : '';
  const errorCode = /^\d{5}$/.test(rawCode) || /^E[A-Z0-9_]{1,24}$/.test(rawCode)
    ? rawCode
    : undefined;
  return {
    error_type: errorType,
    ...(errorCode ? { error_code: errorCode } : {}),
  };
}
