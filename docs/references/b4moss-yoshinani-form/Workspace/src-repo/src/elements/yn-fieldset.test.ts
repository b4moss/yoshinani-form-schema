import { beforeEach, describe, expect, it } from 'vitest';
import './yn-fieldset';
import './yn-text-field';

describe('yn-fieldset', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('generates fieldset and legend from label', () => {
    document.body.innerHTML = `
      <yn-fieldset label="基本情報">
        <div data-yn-fieldset-grid></div>
      </yn-fieldset>
    `;
    const host = document.querySelector('yn-fieldset')!;
    expect(host.querySelector('fieldset')).not.toBeNull();
    expect(host.querySelector('legend')?.textContent).toBe('基本情報');
  });

  it('keeps author fieldset', () => {
    document.body.innerHTML = `
      <yn-fieldset>
        <fieldset>
          <legend>既存</legend>
        </fieldset>
      </yn-fieldset>
    `;
    expect(document.querySelectorAll('fieldset')).toHaveLength(1);
    expect(document.querySelector('legend')?.textContent).toBe('既存');
  });

  it('shows aggregate validity only after focus leaves the fieldset', () => {
    document.body.innerHTML = `
      <yn-fieldset label="住所">
        <yn-text-field name="city" label="市区町村" required></yn-text-field>
        <yn-text-field name="street" label="番地" required></yn-text-field>
      </yn-fieldset>
    `;
    const host = document.querySelector('yn-fieldset')!;
    const inputs = host.querySelectorAll('input');
    const status = host.querySelector('[data-yn-validity]') as HTMLElement;

    expect(status.hidden).toBe(true);

    inputs[0]?.dispatchEvent(
      new FocusEvent('focusout', { bubbles: true, relatedTarget: inputs[1] ?? null }),
    );
    expect(host.hasAttribute('data-yn-touched')).toBe(false);
    expect(status.hidden).toBe(true);

    inputs[1]?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    expect(host.hasAttribute('data-yn-touched')).toBe(true);
    expect(status.getAttribute('data-yn-validity-state')).toBe('invalid');
    expect(status.getAttribute('aria-hidden')).toBe('true');
    expect(status.querySelector('[data-yn-validity-icon="invalid"]')).not.toBeNull();
    expect(status.textContent?.includes('×')).toBe(false);

    for (const input of inputs) {
      input.value = '入力済み';
      input.dispatchEvent(new Event('input', { bubbles: true }));
    }
    expect(status.getAttribute('data-yn-validity-state')).toBe('valid');
    expect(status.querySelector('[data-yn-validity-icon="valid"]')).not.toBeNull();
  });
});
