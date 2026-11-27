import { beforeEach, describe, expect, it } from 'vitest';
import './yn-form';
import './yn-text-field';
import './yn-submit-button';
import './yn-fieldset';

describe('yn-form', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  function mount(html: string) {
    document.body.innerHTML = html;
    return document.body.querySelector('yn-form') as HTMLElement & {
      validateAll(): Array<{ message: string }>;
      form: HTMLFormElement | null;
      renderErrorSummary(errors: Array<{
        control: HTMLElement;
        message: string;
        label: string;
        host: HTMLElement | null;
      }>): void;
      clearErrorSummary(): void;
    };
  }

  it('generates a form from host attributes without auto summary host', () => {
    const el = mount(`
      <yn-form method="post" action="/submit">
        <yn-text-field name="n" label="名前"></yn-text-field>
      </yn-form>
    `);
    const form = el.form;
    expect(form).not.toBeNull();
    expect(form?.getAttribute('method')).toBe('post');
    expect(form?.getAttribute('action')).toBe('/submit');
    expect(form?.noValidate).toBe(true);
    expect(form?.querySelector('[data-yn-error-summary]')).toBeNull();
  });

  it('keeps author-provided form', () => {
    const el = mount(`
      <yn-form>
        <form id="f" method="get">
          <div data-yn-error-summary></div>
          <yn-text-field name="n" label="名前" required></yn-text-field>
        </form>
      </yn-form>
    `);
    expect(el.form?.id).toBe('f');
    expect(el.form?.getAttribute('method')).toBe('get');
  });

  it('validateAll returns errors; renderErrorSummary is opt-in', () => {
    const el = mount(`
      <yn-form method="post">
        <yn-text-field name="n" label="名前" required>
          <span slot="error" data-yn-when="valueMissing">必須</span>
        </yn-text-field>
      </yn-form>
    `);
    const errors = el.validateAll();
    expect(errors.length).toBeGreaterThan(0);
    expect(el.querySelector('[data-yn-error-summary-box]')).toBeNull();
    el.renderErrorSummary(
      errors.map((e) => ({
        ...e,
        control: el.querySelector('input')!,
        label: '名前',
        host: el.querySelector('yn-text-field'),
      })),
    );
    expect(el.querySelector('[data-yn-error-summary-box]')).not.toBeNull();
    el.clearErrorSummary();
    expect(el.querySelector('[data-yn-error-summary-box]')).toBeNull();
  });

  it('prevents invalid submit without auto error summary', () => {
    const el = mount(`
      <yn-form method="post">
        <yn-text-field name="n" label="名前" required></yn-text-field>
        <yn-submit-button label="送信"></yn-submit-button>
      </yn-form>
    `);
    const form = el.form!;
    let submitted = false;
    form.addEventListener('submit', () => {
      submitted = true;
    });
    const event = new Event('submit', { bubbles: true, cancelable: true });
    const prevented = !form.dispatchEvent(event) || event.defaultPrevented;
    expect(prevented || !submitted).toBe(true);
    expect(el.querySelector('[data-yn-error-summary-box]')).toBeNull();
    expect(el.querySelector('yn-text-field')?.hasAttribute('data-yn-invalid')).toBe(true);
  });

  it('reveals aggregate fieldset validity on submit', () => {
    const el = mount(`
      <yn-form method="post">
        <yn-fieldset label="住所">
          <yn-text-field name="city" label="市区町村" required></yn-text-field>
        </yn-fieldset>
        <yn-submit-button label="送信"></yn-submit-button>
      </yn-form>
    `);
    const fieldset = el.querySelector('yn-fieldset')!;
    const status = fieldset.querySelector('[data-yn-validity]') as HTMLElement;

    expect(status.hidden).toBe(true);
    el.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));

    expect(fieldset.hasAttribute('data-yn-touched')).toBe(true);
    expect(status.getAttribute('data-yn-validity-state')).toBe('invalid');
  });
});
