import { beforeEach, describe, expect, it } from 'vitest';
import './yn-form';
import './yn-text-field';
import './yn-submit-button';
import type { YnSubmitDetail } from './yn-form';

describe('yn-submit async', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  function mountValidForm() {
    document.body.innerHTML = `
      <yn-form method="post">
        <yn-text-field name="n" label="名前" value="a"></yn-text-field>
        <yn-submit-button label="送信"></yn-submit-button>
      </yn-form>
    `;
    return {
      host: document.querySelector('yn-form')!,
      form: document.querySelector('form')!,
      submit: document.querySelector('yn-submit-button') as HTMLElement & {
        locked: boolean;
        unlock(): void;
      },
    };
  }

  it('fires yn-submit with formData after validation', () => {
    const { host, form } = mountValidForm();
    let seen: YnSubmitDetail | null = null;
    host.addEventListener('yn-submit', ((event: CustomEvent<YnSubmitDetail>) => {
      seen = event.detail;
      event.preventDefault();
    }) as EventListener);
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(seen).not.toBeNull();
    expect(seen!.formData.get('n')).toBe('a');
  });

  it('locks while respondWith promise is pending and unlocks on resolve', async () => {
    const { host, form, submit } = mountValidForm();
    let resolve!: () => void;
    const promise = new Promise<void>((r) => {
      resolve = r;
    });
    host.addEventListener('yn-submit', ((event: CustomEvent<YnSubmitDetail>) => {
      event.preventDefault();
      event.detail.respondWith(promise);
    }) as EventListener);

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submit.locked).toBe(true);
    resolve();
    await promise;
    await Promise.resolve();
    expect(submit.locked).toBe(false);
  });

  it('unlocks when respondWith promise rejects', async () => {
    const { host, form, submit } = mountValidForm();
    host.addEventListener('yn-submit', ((event: CustomEvent<YnSubmitDetail>) => {
      event.preventDefault();
      event.detail.respondWith(Promise.reject(new Error('fail')));
    }) as EventListener);

    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submit.locked).toBe(true);
    await new Promise((r) => setTimeout(r, 0));
    expect(submit.locked).toBe(false);
  });

  it('does not lock when only preventDefault is used', async () => {
    const { host, form, submit } = mountValidForm();
    host.addEventListener('yn-submit', ((event: CustomEvent<YnSubmitDetail>) => {
      event.preventDefault();
    }) as EventListener);
    form.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    await Promise.resolve();
    expect(submit.locked).toBe(false);
  });

  it('does not fire yn-submit when validation fails', () => {
    document.body.innerHTML = `
      <yn-form method="post">
        <yn-text-field name="n" label="名前" required></yn-text-field>
        <yn-submit-button label="送信"></yn-submit-button>
      </yn-form>
    `;
    const host = document.querySelector('yn-form')!;
    let fired = false;
    host.addEventListener('yn-submit', () => {
      fired = true;
    });
    document.querySelector('form')!.dispatchEvent(
      new Event('submit', { bubbles: true, cancelable: true }),
    );
    expect(fired).toBe(false);
  });
});
