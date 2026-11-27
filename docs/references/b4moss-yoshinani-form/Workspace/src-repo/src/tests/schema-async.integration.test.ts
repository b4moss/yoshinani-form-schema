import { beforeEach, describe, expect, it } from 'vitest';
import { createForm } from '../renderer/create-form';
import type { YnSubmitDetail } from '../elements/yn-form';

describe('schema form + yn-submit', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  const schema = {
    type: 'object' as const,
    properties: {
      name: { type: 'string' as const, title: '氏名' },
      agree: { type: 'boolean' as const, title: '同意' },
    },
    required: ['name', 'agree'],
  };

  const uiSchema = {
    fields: {
      agree: { widget: 'terms-checkbox' as const },
    },
    submit: { label: '送信' },
  };

  it('does not fire yn-submit when schema/required validation fails', () => {
    const form = createForm(schema, uiSchema);
    document.body.append(form);
    let fired = false;
    form.addEventListener('yn-submit', () => {
      fired = true;
    });
    form.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(fired).toBe(false);
  });

  it('locks via respondWith after valid schema form submit', async () => {
    const form = createForm(schema, uiSchema, {
      initialData: { name: '太郎', agree: true },
    });
    document.body.append(form);
    const submit = form.querySelector('yn-submit-button') as HTMLElement & {
      locked: boolean;
    };
    let resolve!: () => void;
    const promise = new Promise<void>((r) => {
      resolve = r;
    });
    form.addEventListener('yn-submit', ((event: CustomEvent<YnSubmitDetail>) => {
      event.preventDefault();
      event.detail.respondWith(promise);
    }) as EventListener);

    form.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    expect(submit.locked).toBe(true);
    resolve();
    await promise;
    await Promise.resolve();
    expect(submit.locked).toBe(false);
  });

  it('throws when respondWith is called twice', () => {
    const form = createForm(schema, uiSchema, {
      initialData: { name: '太郎', agree: true },
    });
    document.body.append(form);
    form.addEventListener('yn-submit', ((event: CustomEvent<YnSubmitDetail>) => {
      event.preventDefault();
      event.detail.respondWith(Promise.resolve());
      expect(() => event.detail.respondWith(Promise.resolve())).toThrow(/once/i);
    }) as EventListener);
    form.form!.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  });
});
