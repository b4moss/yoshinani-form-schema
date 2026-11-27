import { beforeEach, describe, expect, it } from 'vitest';
import './yn-textarea-field';

describe('yn-textarea-field', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  function mount(html: string) {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement & { validate(): boolean };
  }

  it('generates a textarea from attributes', () => {
    const field = mount(`<yn-textarea-field name="m" label="メッセージ" rows="4" required></yn-textarea-field>`);
    const ta = field.querySelector('textarea');
    expect(ta?.getAttribute('name')).toBe('m');
    expect(ta?.rows).toBe(4);
    expect(ta?.required).toBe(true);
  });

  it('validates required with data-yn-when', () => {
    const field = mount(`
      <yn-textarea-field name="m" label="メッセージ" required>
        <span slot="error" data-yn-when="valueMissing">必須です</span>
      </yn-textarea-field>
    `);
    expect(field.validate()).toBe(false);
    expect(field.querySelector('[data-yn-error]')?.textContent).toBe('必須です');
  });

  it('accepts hybrid author textarea', () => {
    const field = mount(`
      <yn-textarea-field label="メッセージ">
        <textarea slot="control" name="m" required></textarea>
      </yn-textarea-field>
    `);
    expect(field.querySelectorAll('textarea')).toHaveLength(1);
    expect(field.validate()).toBe(false);
  });
});
