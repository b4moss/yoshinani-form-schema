import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = { title: 'Fields/yn-terms-checkbox' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () =>
    html`<yn-terms-checkbox name="agreement" label="利用規約に同意する"></yn-terms-checkbox>`,
};

export const Checked: Story = {
  render: () =>
    html`<yn-terms-checkbox name="agreement" label="利用規約に同意する" checked></yn-terms-checkbox>`,
};

export const RequiredError: Story = {
  render: () => html`
    <yn-terms-checkbox name="agreement" label="利用規約に同意する">
      <span slot="error" data-yn-when="valueMissing">同意が必要です</span>
    </yn-terms-checkbox>
  `,
  play: async ({ canvasElement }) => {
    (canvasElement.querySelector('yn-terms-checkbox') as HTMLElement & { validate(): void })?.validate();
  },
};

export const Disabled: Story = {
  render: () =>
    html`<yn-terms-checkbox name="agreement" label="利用規約に同意する" disabled></yn-terms-checkbox>`,
};

export const LabelLengths: Story = {
  render: () => html`
    <div style="display: grid; gap: 8px">
      <yn-terms-checkbox name="a" label="同意する"></yn-terms-checkbox>
      <yn-terms-checkbox
        name="b"
        label="左右の padding とマーク・ラベル gap を確認する長い同意ラベル"
      ></yn-terms-checkbox>
    </div>
  `,
};
