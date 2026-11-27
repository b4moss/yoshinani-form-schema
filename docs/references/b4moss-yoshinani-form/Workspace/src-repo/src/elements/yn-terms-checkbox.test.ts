import { beforeEach, describe, expect, it } from 'vitest';
import './yn-terms-checkbox';

describe('yn-terms-checkbox', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  function mount(html: string) {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement & { validate(): boolean };
  }

  it('forces required on generated checkbox', () => {
    const field = mount(
      `<yn-terms-checkbox name="agreement" label="利用規約に同意する"></yn-terms-checkbox>`,
    );
    expect(field.querySelector('input')?.required).toBe(true);
  });

  it('shows slotted error when unchecked', () => {
    const field = mount(`
      <yn-terms-checkbox name="agreement">
        <span slot="label">同意する</span>
        <span slot="error" data-yn-when="valueMissing">同意が必要です</span>
      </yn-terms-checkbox>
    `);
    expect(field.validate()).toBe(false);
    expect(field.querySelector('[data-yn-error]')?.textContent).toBe('同意が必要です');
  });

  it('passes when checked', () => {
    const field = mount(
      `<yn-terms-checkbox name="agreement" label="同意" checked></yn-terms-checkbox>`,
    );
    expect(field.validate()).toBe(true);
  });
});
