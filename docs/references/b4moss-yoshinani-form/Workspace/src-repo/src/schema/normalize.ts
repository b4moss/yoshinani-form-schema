import { YnSchemaError } from './errors';
import type {
  JsonSchema,
  JsonSchemaFormat,
  JsonSchemaProperty,
  NormalizedProperty,
  NormalizedSchema,
} from './types';

const UNSUPPORTED_KEYWORDS = [
  '$ref',
  'oneOf',
  'anyOf',
  'allOf',
  'if',
  'then',
  'else',
  'dependentRequired',
  'dependentSchemas',
  'prefixItems',
  'items',
  'contains',
  'unevaluatedProperties',
  'unevaluatedItems',
] as const;

function assertNoUnsupported(node: Record<string, unknown>, path: string): void {
  for (const key of UNSUPPORTED_KEYWORDS) {
    if (key in node) {
      throw new YnSchemaError(
        'UNSUPPORTED_KEYWORD',
        `Unsupported JSON Schema keyword "${key}" at ${path}`,
      );
    }
  }
}

function normalizeFormat(format: string | undefined, path: string): JsonSchemaFormat | undefined {
  if (!format) {
    return undefined;
  }
  if (format === 'email' || format === 'uri') {
    return format;
  }
  throw new YnSchemaError(
    'UNSUPPORTED_FORMAT',
    `Unsupported format "${format}" at ${path}. Supported: email, uri`,
  );
}

function normalizeProperty(
  name: string,
  prop: JsonSchemaProperty,
  required: Set<string>,
): NormalizedProperty {
  const path = `#/properties/${name}`;
  assertNoUnsupported(prop, path);

  if (prop.type === 'object' || prop.type === 'array' || prop.type === 'null') {
    throw new YnSchemaError(
      'UNSUPPORTED_TYPE',
      `Unsupported type "${String(prop.type)}" at ${path}. MVP supports string and boolean`,
    );
  }
  if (prop.type === 'number' || prop.type === 'integer') {
    throw new YnSchemaError(
      'UNSUPPORTED_TYPE',
      `Unsupported type "${prop.type}" at ${path}. MVP supports string and boolean`,
    );
  }

  let type: 'string' | 'boolean' = 'string';
  if (prop.type === 'boolean') {
    type = 'boolean';
  } else if (prop.type === 'string' || prop.type === undefined) {
    type = 'string';
  } else {
    throw new YnSchemaError(
      'UNSUPPORTED_TYPE',
      `Unsupported type at ${path}`,
    );
  }

  if (type === 'boolean' && prop.enum) {
    throw new YnSchemaError(
      'UNSUPPORTED_COMBO',
      `boolean with enum is not supported at ${path}`,
    );
  }

  const enumValues = prop.enum?.map((v) => String(v));

  const result: NormalizedProperty = {
    name,
    type,
    title: prop.title?.trim() || name,
    required: required.has(name),
  };
  if (prop.description !== undefined) {
    result.description = prop.description;
  }
  if (prop.default !== undefined) {
    result.defaultValue = prop.default;
  }
  if (enumValues && enumValues.length > 0) {
    result.enumValues = enumValues;
  }
  if (typeof prop.minLength === 'number') {
    result.minLength = prop.minLength;
  }
  if (typeof prop.maxLength === 'number') {
    result.maxLength = prop.maxLength;
  }
  if (typeof prop.pattern === 'string') {
    result.pattern = prop.pattern;
  }
  const format = normalizeFormat(prop.format, path);
  if (format !== undefined) {
    result.format = format;
  }
  return result;
}

/**
 * Normalize and validate a minimal JSON Schema document for form generation.
 */
export function normalizeJsonSchema(schema: JsonSchema): NormalizedSchema {
  if (!schema || typeof schema !== 'object') {
    throw new YnSchemaError('INVALID_SCHEMA', 'JSON Schema must be an object');
  }
  assertNoUnsupported(schema, '#');

  if (schema.type !== undefined && schema.type !== 'object') {
    throw new YnSchemaError(
      'UNSUPPORTED_ROOT',
      'Root schema type must be "object"',
    );
  }

  const properties = schema.properties;
  if (!properties || typeof properties !== 'object') {
    throw new YnSchemaError(
      'INVALID_SCHEMA',
      'Root schema must define properties',
    );
  }

  const requiredList = Array.isArray(schema.required) ? schema.required : [];
  const required = new Set(requiredList);
  const normalized: NormalizedProperty[] = [];

  for (const [name, prop] of Object.entries(properties)) {
    if (!prop || typeof prop !== 'object') {
      throw new YnSchemaError(
        'INVALID_PROPERTY',
        `Property "${name}" must be an object`,
      );
    }
    normalized.push(normalizeProperty(name, prop, required));
  }

  for (const name of requiredList) {
    if (!(name in properties)) {
      throw new YnSchemaError(
        'INVALID_REQUIRED',
        `required contains unknown property "${name}"`,
      );
    }
  }

  const result: NormalizedSchema = {
    properties: normalized,
    required: requiredList,
  };
  if (schema.title !== undefined) {
    result.title = schema.title;
  }
  if (schema.description !== undefined) {
    result.description = schema.description;
  }
  return result;
}
