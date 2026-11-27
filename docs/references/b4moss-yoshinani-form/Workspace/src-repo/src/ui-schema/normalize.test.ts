import { describe, expect, it } from 'vitest';
import { normalizeJsonSchema } from '../schema/normalize';
import { normalizeUiSchema } from './normalize';

describe('normalizeUiSchema feedback options', () => {
  const schema = normalizeJsonSchema({
    type: 'object',
    properties: {
      title: { type: 'string', maxLength: 20 },
      body: { type: 'string', maxLength: 100 },
    },
  });

  it('enables counter and progress by default', () => {
    const ui = normalizeUiSchema(schema);

    expect(ui.fields.title?.counter).toBe(true);
    expect(ui.fields.title?.progress).toBe(true);
  });

  it('normalizes explicit opt-outs', () => {
    const ui = normalizeUiSchema(schema, {
      fields: {
        title: { counter: false },
        body: { widget: 'textarea', progress: false },
      },
    });

    expect(ui.fields.title?.counter).toBe(false);
    expect(ui.fields.body?.progress).toBe(false);
  });
});
