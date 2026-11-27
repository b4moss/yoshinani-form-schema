import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import { fieldWrap } from './story-helpers';

const meta: Meta = {
  title: 'Fields/yn-text-field',
};
export default meta;

type Story = StoryObj;

export const Basic: Story = {
  render: () =>
    fieldWrap(html`<yn-text-field name="name" label="氏名"></yn-text-field>`),
};

export const RequiredEmail: Story = {
  render: () =>
    fieldWrap(html`
      <yn-text-field name="email" label="メール" type="email" required autocomplete="email">
        <p slot="assist">勤務先のメールアドレス</p>
        <span slot="error" data-yn-when="valueMissing">必須です</span>
        <span slot="error" data-yn-when="typeMismatch">形式が正しくありません</span>
      </yn-text-field>
    `),
};

export const CounterAndValidity: Story = {
  render: () =>
    fieldWrap(html`
      <yn-text-field
        name="title"
        label="タイトル"
        required
        minlength="3"
        maxlength="40"
        value="入力例"
      >
        <p slot="assist">3〜40文字。カウンタとメッセージの上辺がそろいます</p>
      </yn-text-field>
    `),
  play: async ({ canvasElement }) => {
    const input = canvasElement.querySelector('input');
    input?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
  },
};

export const LayoutAssistErrorCounter: Story = {
  render: () =>
    fieldWrap(html`
      <yn-text-field
        name="long"
        label="長い補助文とカウンタ"
        required
        minlength="2"
        maxlength="9999"
        value="a"
      >
        <p slot="assist">
          これは長めのアシストメッセージです。左列に折り返しつつ、右列のカウンタと validity
          アイコンの上辺が揃うことを確認してください。
        </p>
        <span slot="error" data-yn-when="tooShort">2文字以上で入力してください</span>
      </yn-text-field>
    `),
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector('yn-text-field') as HTMLElement & {
      validate(): boolean;
    };
    field?.validate();
  },
};

export const Error: Story = {
  render: () =>
    fieldWrap(html`
      <yn-text-field name="name" label="氏名" required>
        <span slot="error" data-yn-when="valueMissing">氏名は必須です</span>
      </yn-text-field>
    `),
  play: async ({ canvasElement }) => {
    const field = canvasElement.querySelector('yn-text-field') as HTMLElement & {
      validate(): boolean;
    };
    field?.validate();
  },
};

export const Disabled: Story = {
  render: () =>
    fieldWrap(
      html`<yn-text-field name="name" label="氏名" value="太郎" disabled></yn-text-field>`,
    ),
};
