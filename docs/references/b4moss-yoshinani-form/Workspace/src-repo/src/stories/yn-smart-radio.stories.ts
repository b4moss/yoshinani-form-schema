import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = { title: 'Fields/yn-smart-radio' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => html`
    <yn-fieldset data-yn-radio-group label="連絡方法">
      <fieldset>
        <legend data-yn-radio-legend>連絡方法</legend>
        <div data-yn-radio-options>
          <yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>
          <yn-smart-radio name="contact" value="phone" label="電話"></yn-smart-radio>
        </div>
      </fieldset>
    </yn-fieldset>
  `,
};

export const Checked: Story = {
  render: () => html`
    <yn-fieldset data-yn-radio-group label="連絡方法">
      <fieldset>
        <legend data-yn-radio-legend>連絡方法</legend>
        <div data-yn-radio-options>
          <yn-smart-radio name="contact" value="email" label="メール" checked></yn-smart-radio>
          <yn-smart-radio name="contact" value="phone" label="電話"></yn-smart-radio>
        </div>
      </fieldset>
    </yn-fieldset>
  `,
};

export const RequiredError: Story = {
  render: () => html`
    <yn-fieldset data-yn-radio-group label="連絡方法">
      <fieldset>
        <legend data-yn-radio-legend>連絡方法</legend>
        <div data-yn-radio-options>
          <yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>
        </div>
      </fieldset>
    </yn-fieldset>
  `,
  play: async ({ canvasElement }) => {
    (canvasElement.querySelector('yn-smart-radio') as HTMLElement & { validate(): void })?.validate();
  },
};

export const Disabled: Story = {
  render: () =>
    html`<yn-smart-radio name="contact" value="email" label="メール" disabled></yn-smart-radio>`,
};

export const LabelLengths: Story = {
  render: () => html`
    <div data-yn-radio-options>
      <yn-smart-radio name="len" value="short" label="短い"></yn-smart-radio>
      <yn-smart-radio
        name="len"
        value="long"
        label="左右の padding とマーク・ラベル gap を確認する長いラベル"
      ></yn-smart-radio>
    </div>
  `,
};
