import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import { fieldWrap } from './story-helpers';

const meta: Meta = { title: 'Fields/yn-textarea-field' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () =>
    fieldWrap(html`<yn-textarea-field name="message" label="メッセージ" rows="4"></yn-textarea-field>`),
};

export const WithAssists: Story = {
  render: () =>
    fieldWrap(html`
      <yn-textarea-field name="message" label="メッセージ" required minlength="5">
        <p slot="assist">5文字以上</p>
        <span slot="error" data-yn-when="valueMissing">必須です</span>
      </yn-textarea-field>
    `),
};

export const CounterProgressAndValidity: Story = {
  render: () =>
    fieldWrap(html`
      <yn-textarea-field
        name="message"
        label="メッセージ"
        required
        minlength="10"
        maxlength="120"
        rows="5"
        value="入力中のメッセージ"
      >
        <p slot="assist">
          10〜120文字。プログレスバーの太さと上下余白、カウンタとメッセージの上辺を確認してください。
        </p>
      </yn-textarea-field>
    `),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('textarea');
    input?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  },
};

export const Error: Story = {
  render: () =>
    fieldWrap(html`
      <yn-textarea-field name="message" label="メッセージ" required>
        <span slot="error" data-yn-when="valueMissing">メッセージは必須です</span>
      </yn-textarea-field>
    `),
  play: async ({ canvasElement }) => {
    (canvasElement.querySelector('yn-textarea-field') as HTMLElement & { validate(): void })?.validate();
  },
};

export const Disabled: Story = {
  render: () =>
    fieldWrap(
      html`<yn-textarea-field name="message" label="メッセージ" value="disabled" disabled></yn-textarea-field>`,
    ),
};
