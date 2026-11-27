import { describe, expect, it } from 'vitest';
import { validateControl } from './validate-field';

describe('validateControl', () => {
  it('returns ok for a valid required input', () => {
    const input = document.createElement('input');
    input.required = true;
    input.value = 'ok';
    expect(validateControl(input)).toEqual({ ok: true });
  });

  it('returns ok for disabled invalid controls', () => {
    const input = document.createElement('input');
    input.required = true;
    input.value = '';
    input.disabled = true;
    expect(validateControl(input)).toEqual({ ok: true });
  });

  it('returns a message for an empty required input', () => {
    const input = document.createElement('input');
    input.required = true;
    input.value = '';
    const result = validateControl(input);
    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message.length).toBeGreaterThan(0);
    }
  });

  it('uses host data-yn-error-message when invalid', () => {
    const host = document.createElement('div');
    host.setAttribute('data-yn-error-message', '必須です');
    const input = document.createElement('input');
    input.required = true;
    const result = validateControl(input, host);
    expect(result).toEqual({ ok: false, message: '必須です' });
  });

  it('validates email type', () => {
    const input = document.createElement('input');
    input.type = 'email';
    input.value = 'not-an-email';
    const result = validateControl(input);
    expect(result.ok).toBe(false);
  });
});
