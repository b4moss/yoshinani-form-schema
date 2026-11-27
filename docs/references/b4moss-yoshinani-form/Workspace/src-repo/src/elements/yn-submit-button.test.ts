import { beforeEach, describe, expect, it } from 'vitest';
import './yn-form';
import './yn-text-field';
import './yn-submit-button';

describe('yn-submit-button', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('generates a button from label attribute', () => {
    document.body.innerHTML = `<yn-submit-button label="送信する"></yn-submit-button>`;
    const host = document.querySelector('yn-submit-button')!;
    const button = host.querySelector('button');
    expect(button?.type).toBe('submit');
    expect(button?.textContent).toBe('送信する');
  });

  it('locks on successful submit after microtask when not prevented', async () => {
    document.body.innerHTML = `
      <yn-form method="post">
        <yn-text-field name="n" label="名前" value="a"></yn-text-field>
        <yn-submit-button label="送信"></yn-submit-button>
      </yn-form>
    `;
    const form = document.querySelector('yn-form')!.querySelector('form')!;
    const submit = document.querySelector('yn-submit-button') as HTMLElement & {
      locked: boolean;
      unlock(): void;
    };
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submit.locked).toBe(false);
    await Promise.resolve();
    expect(submit.locked).toBe(true);
    expect(submit.querySelector('button')?.disabled).toBe(true);
    expect(submit.hasAttribute('data-yn-submitting')).toBe(true);
    submit.unlock();
    expect(submit.locked).toBe(false);
  });

  it('does not lock when submit is prevented by yn-form', async () => {
    document.body.innerHTML = `
      <yn-form method="post">
        <yn-text-field name="n" label="名前" required></yn-text-field>
        <yn-submit-button label="送信"></yn-submit-button>
      </yn-form>
    `;
    const form = document.querySelector('form')!;
    const submit = document.querySelector('yn-submit-button') as HTMLElement & { locked: boolean };
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    expect(submit.locked).toBe(false);
  });

  it('does not lock when listener only preventDefault', async () => {
    document.body.innerHTML = `
      <yn-form method="post">
        <yn-text-field name="n" label="名前" value="a"></yn-text-field>
        <yn-submit-button label="送信"></yn-submit-button>
      </yn-form>
    `;
    const form = document.querySelector('form')!;
    const submit = document.querySelector('yn-submit-button') as HTMLElement & { locked: boolean };
    form.addEventListener('submit', (e) => e.preventDefault());
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    expect(submit.locked).toBe(false);
  });
});
