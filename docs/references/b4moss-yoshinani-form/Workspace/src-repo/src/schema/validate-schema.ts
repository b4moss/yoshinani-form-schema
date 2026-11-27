import { isYnControl, type YnControl } from '../elements/dom';
import type { NormalizedProperty, NormalizedSchema } from './types';

export type SchemaFieldError = {
  name: string;
  message: string;
};

function valueFor(name: string, data: Record<string, unknown>): unknown {
  return data[name];
}

function isEmpty(value: unknown): boolean {
  return value === undefined || value === null || value === '';
}

function validateProperty(
  prop: NormalizedProperty,
  data: Record<string, unknown>,
): string | null {
  const value = valueFor(prop.name, data);

  if (prop.required && isEmpty(value) && value !== false) {
    if (prop.type === 'boolean' && value !== true) {
      return `${prop.title}は必須です`;
    }
    if (prop.type !== 'boolean') {
      return `${prop.title}は必須です`;
    }
  }

  if (prop.type === 'boolean') {
    if (value === undefined || value === null || value === '') {
      return prop.required ? `${prop.title}は必須です` : null;
    }
    if (typeof value !== 'boolean' && value !== 'true' && value !== 'false' && value !== 'on' && value !== '1') {
      return `${prop.title}の値が不正です`;
    }
    if (prop.required && value !== true && value !== 'true' && value !== 'on' && value !== '1') {
      return `${prop.title}は必須です`;
    }
    return null;
  }

  if (isEmpty(value)) {
    return null;
  }

  const text = String(value);

  if (prop.enumValues && !prop.enumValues.includes(text)) {
    return `${prop.title}の値が不正です`;
  }
  if (typeof prop.minLength === 'number' && [...text].length < prop.minLength) {
    return `${prop.title}は${prop.minLength}文字以上で入力してください`;
  }
  if (typeof prop.maxLength === 'number' && [...text].length > prop.maxLength) {
    return `${prop.title}は${prop.maxLength}文字以下で入力してください`;
  }
  if (prop.pattern) {
    try {
      if (!new RegExp(prop.pattern).test(text)) {
        return `${prop.title}の形式が正しくありません`;
      }
    } catch {
      return `${prop.title}の形式が正しくありません`;
    }
  }
  if (prop.format === 'email') {
    // Practical subset; Constraint Validation remains primary for type=email.
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(text)) {
      return `${prop.title}の形式が正しくありません`;
    }
  }
  if (prop.format === 'uri') {
    try {
      const url = new URL(text);
      if (url.protocol !== 'http:' && url.protocol !== 'https:') {
        return `${prop.title}の形式が正しくありません`;
      }
    } catch {
      return `${prop.title}の形式が正しくありません`;
    }
  }

  return null;
}

export function formDataToObject(formData: FormData): Record<string, unknown> {
  const data: Record<string, unknown> = {};
  for (const [key, value] of formData.entries()) {
    if (typeof value !== 'string') {
      continue;
    }
    if (key in data) {
      const prev = data[key];
      data[key] = Array.isArray(prev) ? [...prev, value] : [prev, value];
    } else {
      data[key] = value;
    }
  }
  return data;
}

/**
 * Validate form values against a normalized JSON Schema subset.
 */
export function validateAgainstSchema(
  schema: NormalizedSchema,
  data: Record<string, unknown>,
): SchemaFieldError[] {
  const errors: SchemaFieldError[] = [];
  for (const prop of schema.properties) {
    const message = validateProperty(prop, data);
    if (message) {
      errors.push({ name: prop.name, message });
    }
  }
  return errors;
}

export function findControlByName(form: HTMLFormElement, name: string): YnControl | null {
  for (const el of Array.from(form.elements)) {
    if (isYnControl(el) && el.getAttribute('name') === name) {
      return el;
    }
  }
  return null;
}
