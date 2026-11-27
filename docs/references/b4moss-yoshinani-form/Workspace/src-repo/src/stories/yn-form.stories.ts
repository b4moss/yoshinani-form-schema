import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = { title: 'Form/yn-form' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => html`
    <yn-form method="post" action="#">
      <yn-text-field name="name" label="氏名"></yn-text-field>
      <yn-submit-button label="送信する"></yn-submit-button>
    </yn-form>
  `,
};

export const ManualErrorSummary: Story = {
  render: () => html`
    <yn-form method="post" action="#">
      <yn-text-field name="name" label="氏名" required>
        <span slot="error" data-yn-when="valueMissing">氏名は必須です</span>
      </yn-text-field>
      <yn-terms-checkbox name="agreement" label="同意する">
        <span slot="error" data-yn-when="valueMissing">同意が必要です</span>
      </yn-terms-checkbox>
      <yn-submit-button label="送信する"></yn-submit-button>
    </yn-form>
  `,
  play: async ({ canvasElement }) => {
    const form = canvasElement.querySelector('yn-form') as HTMLElement & {
      validateAll(): unknown[];
      renderErrorSummary(errors: unknown[]): void;
    };
    const errors = form.validateAll();
    form.renderErrorSummary(errors as never[]);
  },
};

export const DisabledControls: Story = {
  render: () => html`
    <yn-form method="post" action="#">
      <yn-text-field name="name" label="氏名" value="太郎" disabled></yn-text-field>
      <yn-submit-button label="送信する" disabled></yn-submit-button>
    </yn-form>
  `,
};
