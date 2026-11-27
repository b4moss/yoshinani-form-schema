import { beforeEach, describe, expect, it } from 'vitest';
import './yn-text-field';

describe('yn-text-field', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  function mount(html: string): HTMLElement & {
    validate(): boolean;
    setError(m: string | null): void;
  } {
    document.body.innerHTML = html;
    return document.body.firstElementChild as HTMLElement & {
      validate(): boolean;
      setError(m: string | null): void;
    };
  }

  it('generates control and label from host attributes', () => {
    const field = mount(`<yn-text-field name="n" label="名前" required></yn-text-field>`);
    const input = field.querySelector('input');
    const label = field.querySelector('label');
    expect(input?.getAttribute('name')).toBe('n');
    expect(input?.required).toBe(true);
    expect(label?.textContent).toBe('名前');
    expect(label?.htmlFor).toBe(input?.id);
    expect(field.querySelector('[data-yn-error]')).not.toBeNull();
  });

  it('validates a filled required declarative field', () => {
    const field = mount(
      `<yn-text-field name="n" label="名前" required value="太郎"></yn-text-field>`,
    );
    expect(field.validate()).toBe(true);
    expect(field.hasAttribute('data-yn-invalid')).toBe(false);
  });

  it('shows data-yn-when error for empty required input', () => {
    const field = mount(`
      <yn-text-field name="n" label="名前" required>
        <span slot="error" data-yn-when="valueMissing">名前は必須です</span>
      </yn-text-field>
    `);
    expect(field.validate()).toBe(false);
    expect(field.querySelector('[data-yn-error]')?.textContent).toBe('名前は必須です');
    expect(field.querySelector('input')?.getAttribute('aria-invalid')).toBe('true');
  });

  it('wires multiple assists into aria-describedby', () => {
    const field = mount(`
      <yn-text-field name="n" label="名前">
        <p slot="assist">補助1</p>
        <p slot="assist">補助2</p>
      </yn-text-field>
    `);
    field.validate();
    const described = field.querySelector('input')?.getAttribute('aria-describedby') ?? '';
    const assists = field.querySelectorAll('[slot="assist"]');
    expect(assists).toHaveLength(2);
    expect(described).toContain(assists[0]!.id);
    expect(described).toContain(assists[1]!.id);
  });

  it('uses author-provided control without duplicating', () => {
    const field = mount(`
      <yn-text-field label="名前">
        <input slot="control" name="n" required autocomplete="name">
      </yn-text-field>
    `);
    expect(field.querySelectorAll('input')).toHaveLength(1);
    expect(field.querySelector('input')?.getAttribute('autocomplete')).toBe('name');
  });

  it('keeps v0.1 nested markup working', () => {
    const field = mount(`
      <yn-text-field data-yn-error-message="必須">
        <label for="n">名前</label>
        <input id="n" name="n" required>
      </yn-text-field>
    `);
    expect(field.validate()).toBe(false);
    expect(field.querySelector('[data-yn-error]')?.textContent).toBe('必須');
  });

  it('clears the error via setError(null)', () => {
    const field = mount(`<yn-text-field name="n" required></yn-text-field>`);
    field.validate();
    field.setError(null);
    expect(field.hasAttribute('data-yn-invalid')).toBe(false);
  });

  it('revalidates on input after an error', () => {
    const field = mount(`
      <yn-text-field name="n" required>
        <span slot="error" data-yn-when="valueMissing">必須</span>
      </yn-text-field>
    `);
    field.validate();
    const input = field.querySelector('input')!;
    input.value = 'ok';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(field.hasAttribute('data-yn-invalid')).toBe(false);
  });
});
