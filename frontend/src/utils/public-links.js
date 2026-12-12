const PRODUCT_QUERY_PARAMETER = 'product';
const STORE_QUERY_PARAMETER = 'store';

export function parseProductIdFromUrl(input) {
  try {
    const url = new URL(input, 'https://simbiz.invalid');
    const productId = url.searchParams.get(PRODUCT_QUERY_PARAMETER);
    return productId && /^[a-zA-Z0-9_-]{1,80}$/.test(productId) ? productId : null;
  } catch {
    return null;
  }
}

export function createProductUrl(productId, currentUrl) {
  if (!/^[a-zA-Z0-9_-]{1,80}$/.test(String(productId))) {
    throw new TypeError('A valid product identifier is required');
  }
  const url = new URL(currentUrl);
  url.searchParams.set(PRODUCT_QUERY_PARAMETER, String(productId));
  url.searchParams.delete('store');
  return url.toString();
}

export function parseStoreSlugFromUrl(input) {
  try {
    const url = new URL(input, 'https://simbiz.invalid');
    const slug = url.searchParams.get(STORE_QUERY_PARAMETER);
    return slug && /^[a-zA-Z0-9_-]{1,100}$/.test(slug) ? slug : null;
  } catch {
    return null;
  }
}

export function createStoreUrl(storeSlug, currentUrl) {
  if (!/^[a-zA-Z0-9_-]{1,100}$/.test(String(storeSlug))) {
    throw new TypeError('A valid store slug is required');
  }
  const url = new URL(currentUrl);
  url.searchParams.set(STORE_QUERY_PARAMETER, String(storeSlug));
  url.searchParams.delete(PRODUCT_QUERY_PARAMETER);
  return url.toString();
}

export async function sharePublicUrl(url, browserNavigator = globalThis.navigator) {
  if (typeof browserNavigator?.share === 'function') {
    await browserNavigator.share({ url });
    return 'shared';
  }
  if (typeof browserNavigator?.clipboard?.writeText === 'function') {
    await browserNavigator.clipboard.writeText(url);
    return 'copied';
  }
  return 'unavailable';
}
