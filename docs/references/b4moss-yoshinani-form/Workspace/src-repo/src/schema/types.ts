/** Minimal JSON Schema 2020-12 subset for v0.3.0 MVP. */

export type JsonSchemaFormat = 'email' | 'uri';

export type JsonSchemaProperty = {
  type?: 'string' | 'boolean' | 'number' | 'integer' | 'object' | 'array' | 'null';
  title?: string;
  description?: string;
  default?: unknown;
  enum?: Array<string | number | boolean>;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: string;
  [key: string]: unknown;
};

export type JsonSchema = {
  $schema?: string;
  type?: 'object';
  title?: string;
  description?: string;
  properties?: Record<string, JsonSchemaProperty>;
  required?: string[];
  additionalProperties?: boolean;
  [key: string]: unknown;
};

export type NormalizedProperty = {
  name: string;
  type: 'string' | 'boolean';
  title: string;
  description?: string;
  defaultValue?: unknown;
  enumValues?: string[];
  required: boolean;
  minLength?: number;
  maxLength?: number;
  pattern?: string;
  format?: JsonSchemaFormat;
};

export type NormalizedSchema = {
  title?: string;
  description?: string;
  properties: NormalizedProperty[];
  required: string[];
};
