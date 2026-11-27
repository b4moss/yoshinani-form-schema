import { beforeEach, describe, expect, it } from 'vitest';
import './yn-smart-radio';

describe('yn-smart-radio', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  function mount(html: string) {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement & { validate(): boolean };
  }

  it('generates radio from attributes', () => {
    const field = mount(
      `<yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>`,
    );
    const input = field.querySelector('input');
    expect(input?.type).toBe('radio');
    expect(input?.value).toBe('email');
  });

  it('keeps hybrid author markup', () => {
    const field = mount(`
      <yn-smart-radio>
        <label>
          <input type="radio" name="contact" value="phone">
          <span>電話</span>
        </label>
      </yn-smart-radio>
    `);
    expect(field.querySelector('input')?.value).toBe('phone');
  });

  it('fails validation when required and unchecked', () => {
    const field = mount(
      `<yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>`,
    );
    expect(field.validate()).toBe(false);
  });
});
