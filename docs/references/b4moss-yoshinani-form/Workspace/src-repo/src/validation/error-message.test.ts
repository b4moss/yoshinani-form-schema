import { describe, expect, it } from 'vitest';
import { resolveErrorMessage } from './error-message';

describe('resolveErrorMessage', () => {
  it('uses data-yn-when slot matching valueMissing', () => {
    const host = document.createElement('yn-text-field');
    host.innerHTML = `<span slot="error" data-yn-when="valueMissing">必須です</span>`;
    const input = document.createElement('input');
    input.required = true;
    input.value = '';
    input.checkValidity();
    expect(resolveErrorMessage(input, host)).toBe('必須です');
  });

  it('uses generic slot="error" when no when match text', () => {
    const host = document.createElement('div');
    host.innerHTML = `<span slot="error">汎用エラー</span>`;
    const input = document.createElement('input');
    input.required = true;
    input.checkValidity();
    expect(resolveErrorMessage(input, host)).toBe('汎用エラー');
  });

  it('uses data-yn-error-message on the control', () => {
    const input = document.createElement('input');
    input.setAttribute('data-yn-error-message', 'カスタム');
    input.setCustomValidity('native');
    expect(resolveErrorMessage(input)).toBe('カスタム');
  });

  it('uses data-yn-error-message on the field host', () => {
    const host = document.createElement('div');
    host.setAttribute('data-yn-error-message', 'ホスト');
    const input = document.createElement('input');
    input.setCustomValidity('native');
    expect(resolveErrorMessage(input, host)).toBe('ホスト');
  });

  it('falls back to validationMessage', () => {
    const input = document.createElement('input');
    input.required = true;
    input.value = '';
    input.checkValidity();
    expect(resolveErrorMessage(input).length).toBeGreaterThan(0);
  });

  it('prefers when-slot over data-yn-error-message', () => {
    const host = document.createElement('div');
    host.setAttribute('data-yn-error-message', 'ホスト');
    host.innerHTML = `<span slot="error" data-yn-when="valueMissing">スロット</span>`;
    const input = document.createElement('input');
    input.required = true;
    input.checkValidity();
    expect(resolveErrorMessage(input, host)).toBe('スロット');
  });

  it('prefers customError when over generic slot', () => {
    const host = document.createElement('div');
    host.innerHTML = `
      <span slot="error" data-yn-when="customError">カスタムエラー</span>
      <span slot="error">汎用</span>
    `;
    const input = document.createElement('input');
    input.setCustomValidity('x');
    input.checkValidity();
    expect(resolveErrorMessage(input, host)).toBe('カスタムエラー');
  });
});
