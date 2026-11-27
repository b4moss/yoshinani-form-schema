import { beforeEach, describe, expect, it } from 'vitest';
import './yn-smart-checkbox';

describe('yn-smart-checkbox', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  function mount(html: string) {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement & { validate(): boolean };
  }

  it('generates checkbox with label', () => {
    const field = mount(
      `<yn-smart-checkbox name="news" value="1" label="お知らせを受け取る"></yn-smart-checkbox>`,
    );
    const input = field.querySelector('input');
    expect(input?.type).toBe('checkbox');
    expect(input?.value).toBe('1');
    expect(field.querySelector('label')?.textContent).toContain('お知らせを受け取る');
  });

  it('keeps hybrid author markup', () => {
    const field = mount(`
      <yn-smart-checkbox>
        <label>
          <input type="checkbox" name="news" value="1">
          <span>お知らせ</span>
        </label>
      </yn-smart-checkbox>
    `);
    expect(field.querySelectorAll('input')).toHaveLength(1);
  });

  it('validates required checkbox', () => {
    const field = mount(`
      <yn-smart-checkbox name="agree" label="同意" required>
        <span slot="error" data-yn-when="valueMissing">必須</span>
      </yn-smart-checkbox>
    `);
    expect(field.validate()).toBe(false);
  });
});
