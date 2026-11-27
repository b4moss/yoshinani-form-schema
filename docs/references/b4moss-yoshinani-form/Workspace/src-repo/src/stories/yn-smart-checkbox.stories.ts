import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = { title: 'Fields/yn-smart-checkbox' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () =>
    html`<yn-smart-checkbox name="news" value="1" label="お知らせを受け取る"></yn-smart-checkbox>`,
};

export const Checked: Story = {
  render: () =>
    html`<yn-smart-checkbox name="news" value="1" label="お知らせを受け取る" checked></yn-smart-checkbox>`,
};

export const RequiredError: Story = {
  render: () => html`
    <yn-smart-checkbox name="agree" label="同意する" required>
      <span slot="error" data-yn-when="valueMissing">必須です</span>
    </yn-smart-checkbox>
  `,
  play: async ({ canvasElement }) => {
    (canvasElement.querySelector('yn-smart-checkbox') as HTMLElement & { validate(): void })?.validate();
  },
};

export const Disabled: Story = {
  render: () =>
    html`<yn-smart-checkbox name="news" value="1" label="お知らせを受け取る" disabled></yn-smart-checkbox>`,
};

export const LabelLengths: Story = {
  render: () => html`
    <div style="display: flex; flex-wrap: wrap; gap: 8px">
      <yn-smart-checkbox name="short" value="1" label="短い"></yn-smart-checkbox>
      <yn-smart-checkbox
        name="long"
        value="1"
        label="左右の padding とマーク・ラベル gap を確認する長いラベル"
      ></yn-smart-checkbox>
    </div>
  `,
};
