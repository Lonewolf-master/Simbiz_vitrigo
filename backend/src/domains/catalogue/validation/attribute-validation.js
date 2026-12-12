const SUPPORTED_TYPES = new Set(['array', 'boolean', 'integer', 'number', 'string']);
const SUPPORTED_FILTER_TYPES = new Set(['boolean', 'integer', 'string']);

function typeMatches(value, type) {
  if (type === 'array') return Array.isArray(value);
  if (type === 'integer') return Number.isSafeInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'string') return typeof value === 'string';
  return false;
}

function schemaIsSupported(schema) {
  if (!schema || typeof schema !== 'object' || Array.isArray(schema)) return false;
  if (schema.type !== 'object' || !schema.properties || typeof schema.properties !== 'object' || Array.isArray(schema.properties)) return false;
  if (schema.additionalProperties !== undefined && typeof schema.additionalProperties !== 'boolean') return false;
  for (const definition of Object.values(schema.properties)) {
    if (!definition || typeof definition !== 'object' || !SUPPORTED_TYPES.has(definition.type)) return false;
    if (definition.enum !== undefined && !Array.isArray(definition.enum)) return false;
    if (definition.items && (!definition.items.type || !SUPPORTED_TYPES.has(definition.items.type))) return false;
    for (const bound of ['minimum', 'maximum']) {
      if (definition[bound] !== undefined && (typeof definition[bound] !== 'number' || !Number.isFinite(definition[bound]))) return false;
    }
    for (const bound of ['minLength', 'maxLength', 'minItems', 'maxItems']) {
      if (definition[bound] !== undefined && (!Number.isSafeInteger(definition[bound]) || definition[bound] < 0)) return false;
    }
    if (definition.minimum !== undefined && definition.maximum !== undefined && definition.minimum > definition.maximum) return false;
    if (definition.minLength !== undefined && definition.maxLength !== undefined && definition.minLength > definition.maxLength) return false;
    if (definition.minItems !== undefined && definition.maxItems !== undefined && definition.minItems > definition.maxItems) return false;
  }
  const required = schema.required ?? [];
  return Array.isArray(required) && required.every((key) => typeof key === 'string');
}

export function validateAttributeFilterValue(value, definition) {
  if (typeof value !== 'string' || !definition?.filterable || !SUPPORTED_FILTER_TYPES.has(definition.type)) return false;
  if (definition.type === 'boolean') {
    const valid = value === 'true' || value === 'false';
    return valid && (!definition.enum || definition.enum.includes(value === 'true'));
  }
  if (definition.type === 'integer') {
    if (value === '-0' || !/^-?(?:0|[1-9]\d*)$/.test(value)) return false;
    const numericValue = Number(value);
    return Number.isSafeInteger(numericValue)
      && (definition.minimum === undefined || numericValue >= definition.minimum)
      && (definition.maximum === undefined || numericValue <= definition.maximum)
      && (!definition.enum || definition.enum.includes(numericValue));
  }
  return value.length > 0
    && (definition.minLength === undefined || value.length >= definition.minLength)
    && (definition.maxLength === undefined || value.length <= definition.maxLength)
    && (!definition.enum || definition.enum.includes(value));
}

export function validateAttributes(attributes, schema) {
  if (!schemaIsSupported(schema)) {
    return { valid: false, errors: [{ path: '$schema', message: 'Category attribute schema is not supported.' }] };
  }
  if (!attributes || typeof attributes !== 'object' || Array.isArray(attributes)) {
    return { valid: false, errors: [{ path: '$', message: 'Attributes must be an object.' }] };
  }

  const errors = [];
  const properties = schema.properties;
  for (const requiredKey of schema.required ?? []) {
    if (!(requiredKey in properties)) {
      errors.push({ path: '$schema.required', message: 'Required attribute is not defined.' });
    } else if (!(requiredKey in attributes)) {
      errors.push({ path: requiredKey, message: 'Required attribute is missing.' });
    }
  }

  for (const [key, value] of Object.entries(attributes)) {
    const definition = properties[key];
    if (!definition) {
      if (schema.additionalProperties !== true) {
        errors.push({ path: key, message: 'Attribute is not defined for this category.' });
      }
      continue;
    }
    if (!typeMatches(value, definition.type)) {
      errors.push({ path: key, message: `Expected ${definition.type}.` });
      continue;
    }
    if (definition.enum && !definition.enum.includes(value)) {
      errors.push({ path: key, message: 'Value is not allowed.' });
    }
    if (typeof value === 'number') {
      if (definition.minimum !== undefined && value < definition.minimum) errors.push({ path: key, message: `Value must be at least ${definition.minimum}.` });
      if (definition.maximum !== undefined && value > definition.maximum) errors.push({ path: key, message: `Value must be at most ${definition.maximum}.` });
    }
    if (typeof value === 'string') {
      if (definition.minLength !== undefined && value.length < definition.minLength) errors.push({ path: key, message: `Value must contain at least ${definition.minLength} characters.` });
      if (definition.maxLength !== undefined && value.length > definition.maxLength) errors.push({ path: key, message: `Value must contain at most ${definition.maxLength} characters.` });
    }
    if (Array.isArray(value)) {
      if (definition.minItems !== undefined && value.length < definition.minItems) errors.push({ path: key, message: `Value must contain at least ${definition.minItems} items.` });
      if (definition.maxItems !== undefined && value.length > definition.maxItems) errors.push({ path: key, message: `Value must contain at most ${definition.maxItems} items.` });
      if (definition.items) {
        value.forEach((item, index) => {
          if (!typeMatches(item, definition.items.type)) errors.push({ path: `${key}[${index}]`, message: `Expected ${definition.items.type}.` });
        });
      }
    }
  }

  return { valid: errors.length === 0, errors };
}
