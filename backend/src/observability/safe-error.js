const SAFE_ERROR_TYPES = new Set([
  'Error',
  'TypeError',
  'RangeError',
  'SyntaxError',
  'ReferenceError',
  'URIError',
]);
const SAFE_PLATFORM_CODES = new Set([
  'EACCES',
  'EADDRINUSE',
  'ECONNABORTED',
  'ECONNREFUSED',
  'ECONNRESET',
  'EPIPE',
  'ETIMEDOUT',
  'ENETUNREACH',
  'ENOTFOUND',
  'EMFILE',
  'ENFILE',
  'ERR_SERVER_NOT_RUNNING',
]);

export function safeErrorFields(error) {
  const errorType = SAFE_ERROR_TYPES.has(error?.name) ? error.name : 'Error';
  const rawCode = typeof error?.code === 'string' ? error.code : '';
  const errorCode = /^\d{5}$/.test(rawCode) || SAFE_PLATFORM_CODES.has(rawCode)
    ? rawCode
    : undefined;
  return {
    error_type: errorType,
    ...(errorCode ? { error_code: errorCode } : {}),
  };
}
