import { beforeEach, describe, expect, it } from 'vitest';
import '../index';

describe('integration v0.2', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('runs a declarative form end-to-end', () => {
    document.body.innerHTML = `
      <yn-form method="post" action="#">
        <yn-fieldset label="基本情報">
          <div data-yn-fieldset-grid>
            <yn-text-field name="name" label="氏名" required data-yn-full>
              <p slot="assist">本名を入力</p>
              <span slot="error" data-yn-when="valueMissing">氏名は必須です</span>
            </yn-text-field>
            <yn-textarea-field name="message" label="メッセージ" required minlength="5" data-yn-full>
              <span slot="error" data-yn-when="tooShort">5文字以上</span>
            </yn-textarea-field>
          </div>
        </yn-fieldset>
        <yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>
        <yn-terms-panel aria-label="規約">
          <div slot="content"><p>規約本文</p></div>
        </yn-terms-panel>
        <yn-terms-checkbox name="agreement" label="同意する">
          <span slot="error" data-yn-when="valueMissing">同意が必要です</span>
        </yn-terms-checkbox>
        <yn-submit-button label="送信する"></yn-submit-button>
      </yn-form>
    `;

    const formHost = document.querySelector('yn-form') as HTMLElement & {
      validateAll(): Array<{ message: string }>;
      form: HTMLFormElement | null;
    };
    expect(formHost.form).not.toBeNull();
    expect(document.querySelectorAll('input, textarea')).not.toHaveLength(0);

    const errors = formHost.validateAll();
    expect(errors.length).toBeGreaterThan(0);
    expect(document.querySelector('yn-text-field')?.hasAttribute('data-yn-invalid')).toBe(true);

    const name = document.querySelector<HTMLInputElement>('input[name="name"]')!;
    name.value = '太郎';
    const message = document.querySelector<HTMLTextAreaElement>('textarea[name="message"]')!;
    message.value = 'hello';
    const radio = document.querySelector<HTMLInputElement>('input[name="contact"]')!;
    radio.checked = true;
    const agree = document.querySelector<HTMLInputElement>('input[name="agreement"]')!;
    agree.checked = true;

    expect(formHost.validateAll()).toHaveLength(0);
  });
});
