import { describe, expect, it } from 'vitest';
import { normalizeJsonSchema } from './normalize';
import { formDataToObject, validateAgainstSchema } from './validate-schema';

describe('validateAgainstSchema', () => {
  const schema = normalizeJsonSchema({
    type: 'object',
    properties: {
      name: { type: 'string', title: '氏名', minLength: 2 },
      email: { type: 'string', title: 'メール', format: 'email' },
      agree: { type: 'boolean', title: '同意' },
      contact: { type: 'string', title: '連絡', enum: ['email', 'phone'] },
    },
    required: ['name', 'agree', 'contact'],
  });

  it('reports required / format / enum errors', () => {
    const errors = validateAgainstSchema(schema, {
      name: 'a',
      email: 'not-an-email',
      contact: 'fax',
    });
    expect(errors.map((e) => e.name).sort()).toEqual([
      'agree',
      'contact',
      'email',
      'name',
    ]);
  });

  it('accepts valid data', () => {
    const errors = validateAgainstSchema(schema, {
      name: '太郎',
      email: 'a@example.com',
      agree: true,
      contact: 'email',
    });
    expect(errors).toEqual([]);
  });

  it('converts FormData to object', () => {
    const fd = new FormData();
    fd.append('name', 'a');
    fd.append('tag', '1');
    fd.append('tag', '2');
    expect(formDataToObject(fd)).toEqual({ name: 'a', tag: ['1', '2'] });
  });
});
