const SCALAR_FILTER_TYPES = new Set(['string', 'integer', 'boolean']);

export function slugifyCategory(name) {
  return String(name)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

export function getFilterableCategoryAttributes(schema) {
  return Object.entries(schema?.properties ?? {})
    .filter(([, definition]) => definition?.filterable === true && SCALAR_FILTER_TYPES.has(definition.type))
    .sort(([left], [right]) => left.localeCompare(right));
}

export function serializeAttributeFilter(key, rawValue, schema) {
  const definition = schema?.properties?.[key];
  if (!definition?.filterable || !SCALAR_FILTER_TYPES.has(definition.type)) return '';
  const value = String(rawValue ?? '').trim();
  if (!value || value.length > 100 || value.includes(':')) return '';

  if (definition.type === 'boolean') {
    if (!['true', 'false'].includes(value)) return '';
    if (definition.enum && !definition.enum.includes(value === 'true')) return '';
  }
  if (definition.type === 'integer') {
    if (value === '-0' || !/^-?(?:0|[1-9]\d*)$/.test(value)) return '';
    const number = Number(value);
    if (!Number.isSafeInteger(number)
      || (definition.minimum !== undefined && number < definition.minimum)
      || (definition.maximum !== undefined && number > definition.maximum)
      || (definition.enum && !definition.enum.includes(number))) return '';
  }
  if (definition.type === 'string') {
    if ((definition.minLength !== undefined && value.length < definition.minLength)
      || (definition.maxLength !== undefined && value.length > definition.maxLength)
      || (definition.enum && !definition.enum.includes(value))) return '';
  }

  return `${key}:${value}`;
}
