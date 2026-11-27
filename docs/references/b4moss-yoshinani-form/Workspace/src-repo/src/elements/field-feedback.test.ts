import { beforeEach, describe, expect, it } from 'vitest';
import './yn-text-field';
import './yn-textarea-field';

describe('field feedback', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('shows counter when maxlength is set', () => {
    document.body.innerHTML = `
      <yn-text-field name="n" label="名前" maxlength="10" value="abc"></yn-text-field>
    `;
    const host = document.querySelector('yn-text-field')!;
    const counter = host.querySelector('[data-yn-counter]') as HTMLElement;
    expect(counter.hidden).toBe(false);
    expect(counter.textContent).toBe('3/10');
  });

  it('hides counter without maxlength or with no-counter', () => {
    document.body.innerHTML = `
      <yn-text-field name="a" label="A" value="x"></yn-text-field>
      <yn-text-field name="b" label="B" maxlength="5" no-counter value="hi"></yn-text-field>
    `;
    expect(document.querySelector('yn-text-field[name="a"] [data-yn-counter]')?.hasAttribute('hidden')).toBe(
      true,
    );
    expect(document.querySelector('yn-text-field[name="b"] [data-yn-counter]')?.hasAttribute('hidden')).toBe(
      true,
    );
  });

  it('hides textarea progress with no-progress', () => {
    document.body.innerHTML = `
      <yn-textarea-field
        name="m"
        label="メッセージ"
        maxlength="20"
        no-progress
      ></yn-textarea-field>
    `;

    expect(
      document
        .querySelector('yn-textarea-field [data-yn-progress]')
        ?.hasAttribute('hidden'),
    ).toBe(true);
  });

  it('shows textarea progress and validity SVG after blur', () => {
    document.body.innerHTML = `
      <yn-textarea-field name="m" label="メッセージ" required minlength="3" maxlength="20"></yn-textarea-field>
    `;
    const host = document.querySelector('yn-textarea-field')!;
    const progress = host.querySelector('[data-yn-progress]') as HTMLElement;
    expect(progress.hidden).toBe(false);

    const input = host.querySelector('textarea')!;
    input.value = 'ab';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.querySelector('[data-yn-counter]')?.textContent).toBe('2/20');
    expect(progress.getAttribute('aria-valuenow')).toBe('2');
    expect(progress.getAttribute('aria-valuemax')).toBe('20');
    const status = host.querySelector('[data-yn-validity]') as HTMLElement;
    expect(status.hidden).toBe(true);
    expect(status.querySelector('svg')).toBeNull();

    input.dispatchEvent(new Event('focusout', { bubbles: true }));
    expect(host.hasAttribute('data-yn-touched')).toBe(true);
    expect(host.querySelector('[data-yn-counter]')?.hasAttribute('data-yn-counter-invalid')).toBe(
      true,
    );
    // Empty + required is reliably invalid across jsdom implementations.
    input.value = '';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(status.getAttribute('data-yn-validity-state')).toBe('invalid');
    expect(status.getAttribute('aria-hidden')).toBe('true');
    expect(status.querySelector('[data-yn-validity-icon="invalid"]')).not.toBeNull();
    expect(status.textContent?.includes('×')).toBe(false);

    input.value = 'abcd';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(host.querySelector('[data-yn-counter]')?.textContent).toBe('4/20');
    expect(host.querySelector('[data-yn-counter]')?.hasAttribute('data-yn-counter-invalid')).toBe(
      false,
    );
    expect(status.getAttribute('data-yn-validity-state')).toBe('valid');
    expect(status.querySelector('[data-yn-validity-icon="valid"]')).not.toBeNull();
  });

  it('keeps validity host aria-hidden while swapping SVG icons', () => {
    document.body.innerHTML = `
      <yn-text-field name="t" label="タイトル" required maxlength="40"></yn-text-field>
    `;
    const host = document.querySelector('yn-text-field')!;
    const input = host.querySelector('input')!;
    input.dispatchEvent(new Event('focusout', { bubbles: true }));
    const status = host.querySelector('[data-yn-validity]') as HTMLElement;
    expect(status.hidden).toBe(false);
    expect(status.getAttribute('aria-hidden')).toBe('true');
    expect(status.querySelector('svg')).not.toBeNull();

    input.value = 'ok';
    input.dispatchEvent(new Event('input', { bubbles: true }));
    expect(status.getAttribute('data-yn-validity-state')).toBe('valid');
    expect(status.querySelector('[data-yn-validity-icon="valid"]')).not.toBeNull();
  });
});
