import { beforeEach, describe, expect, it } from 'vitest';
import { createForm } from './create-form';
import { renderForm } from './render-form';

describe('createForm / renderForm', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  const schema = {
    type: 'object' as const,
    title: '申込',
    properties: {
      name: { type: 'string' as const, title: '氏名' },
      email: { type: 'string' as const, title: 'メール', format: 'email' as const },
      message: { type: 'string' as const, title: 'メッセージ' },
      news: { type: 'boolean' as const, title: 'お知らせ' },
      contact: { type: 'string' as const, title: '連絡', enum: ['email', 'phone'] },
      agreement: { type: 'boolean' as const, title: '同意' },
    },
    required: ['name', 'agreement'],
  };

  const uiSchema = {
    order: ['name', 'email', 'message', 'contact', 'news', 'agreement'],
    fields: {
      name: { fieldset: 'basic', full: true, counter: false },
      email: { fieldset: 'basic', widget: 'email' as const },
      message: {
        fieldset: 'basic',
        widget: 'textarea' as const,
        full: true,
        progress: false,
      },
      contact: { fieldset: 'prefs' },
      news: { fieldset: 'prefs' },
      agreement: { widget: 'terms-checkbox' as const },
    },
    fieldsets: [
      { name: 'basic', label: '基本情報' },
      { name: 'prefs', label: '希望' },
    ],
    submit: { label: '送信する' },
    form: { method: 'post', action: '/submit' },
  };

  it('creates fields and fieldsets', () => {
    const form = createForm(schema, uiSchema, { initialData: { name: '太郎' } });
    expect(form.getAttribute('method')).toBe('post');
    expect(form.querySelectorAll('yn-fieldset')).toHaveLength(3);
    expect(form.querySelector('yn-text-field[name="name"]')).not.toBeNull();
    expect(form.querySelector('yn-textarea-field[name="message"]')).not.toBeNull();
    expect(form.querySelector('yn-text-field[name="name"]')?.hasAttribute('no-counter')).toBe(true);
    expect(
      form.querySelector('yn-textarea-field[name="message"]')?.hasAttribute('no-progress'),
    ).toBe(true);
    expect(form.querySelector('[data-yn-radio-group] [data-yn-radio-legend]')?.textContent).toBe(
      '連絡',
    );
    expect(form.querySelector('[data-yn-radio-group]')?.localName).toBe('yn-fieldset');
    expect(form.querySelectorAll('[data-yn-radio-options] yn-smart-radio[name="contact"]')).toHaveLength(
      2,
    );
    expect(form.querySelector('yn-terms-checkbox[name="agreement"]')).not.toBeNull();
    expect(form.querySelector('yn-submit-button')?.getAttribute('label')).toBe('送信する');
  });

  it('mounts into a target', () => {
    const root = document.createElement('div');
    document.body.append(root);
    const form = renderForm(schema, uiSchema, root);
    expect(root.querySelector('yn-form')).toBe(form);
  });

  it('validateAll fails on required empty fields', () => {
    const form = createForm(schema, uiSchema);
    document.body.append(form);
    const errors = form.validateAll();
    expect(errors.length).toBeGreaterThan(0);
  });
});
