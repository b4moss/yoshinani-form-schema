import { describe, expect, it } from 'vitest';
import { YnSchemaError } from './errors';
import { normalizeJsonSchema } from './normalize';

describe('normalizeJsonSchema', () => {
  it('normalizes string and boolean properties', () => {
    const result = normalizeJsonSchema({
      type: 'object',
      properties: {
        name: { type: 'string', title: '氏名', minLength: 1 },
        agree: { type: 'boolean', title: '同意' },
      },
      required: ['name', 'agree'],
    });
    expect(result.properties).toHaveLength(2);
    expect(result.properties[0]?.required).toBe(true);
    expect(result.properties[1]?.type).toBe('boolean');
  });

  it('accepts enum strings', () => {
    const result = normalizeJsonSchema({
      type: 'object',
      properties: {
        contact: { type: 'string', enum: ['email', 'phone'], title: '連絡' },
      },
    });
    expect(result.properties[0]?.enumValues).toEqual(['email', 'phone']);
  });

  it('rejects $ref', () => {
    expect(() =>
      normalizeJsonSchema({
        type: 'object',
        properties: { a: { $ref: '#/defs/x' } as never },
      }),
    ).toThrow(YnSchemaError);
  });

  it('rejects nested object type', () => {
    expect(() =>
      normalizeJsonSchema({
        type: 'object',
        properties: {
          address: { type: 'object', properties: {} },
        },
      }),
    ).toThrow(/Unsupported type/);
  });

  it('rejects unknown format', () => {
    expect(() =>
      normalizeJsonSchema({
        type: 'object',
        properties: {
          d: { type: 'string', format: 'date' },
        },
      }),
    ).toThrow(/Unsupported format/);
  });
});
