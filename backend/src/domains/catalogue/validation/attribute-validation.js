const typeMatches = (value, type) => {
  if (type === 'array') return Array.isArray(value);
  if (type === 'integer') return Number.isSafeInteger(value);
  if (type === 'number') return typeof value === 'number' && Number.isFinite(value);
  if (type === 'boolean') return typeof value === 'boolean';
  if (type === 'string') return typeof value === 'string';
  return true;
};

export function validateAttributes(attributes, schema) {
  const errors = [];
  if (!attributes || typeof attributes !== 'object' || Array.isArray(attributes)) {
    return { valid: false, errors: [{ path: '$', message: 'Attributes must be an object.' }] };
  }

  const properties = schema?.properties ?? {};
  for (const requiredKey of schema?.required ?? []) {
    if (!(requiredKey in attributes)) {
      errors.push({ path: requiredKey, message: 'Required attribute is missing.' });
    }
  }

  for (const [key, value] of Object.entries(attributes)) {
    const definition = properties[key];
    if (!definition) continue;
    if (!typeMatches(value, definition.type)) {
      errors.push({ path: key, message: `Expected ${definition.type}.` });
      continue;
    }
    if (definition.enum && !definition.enum.includes(value)) {
      errors.push({ path: key, message: 'Value is not allowed.' });
    }
    if (definition.minimum !== undefined && value < definition.minimum) {
      errors.push({ path: key, message: `Value must be at least ${definition.minimum}.` });
    }
  }

  return { valid: errors.length === 0, errors };
}
