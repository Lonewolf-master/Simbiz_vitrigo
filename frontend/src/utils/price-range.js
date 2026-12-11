const isOptionalWholePrice = (value) =>
  value === '' ||
  (/^\d+$/.test(value) &&
    Number.isSafeInteger(Number(value)) &&
    Number(value) >= 0);

export function isValidPriceRange(min, max) {
  if (!isOptionalWholePrice(min) || !isOptionalWholePrice(max)) return false;
  return min === '' || max === '' || Number(min) <= Number(max);
}
