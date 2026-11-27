import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = { title: 'Display/yn-terms-panel' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => html`
    <yn-terms-panel aria-label="利用規約">
      <div slot="content">
        <p>短い規約テキストです。</p>
      </div>
    </yn-terms-panel>
  `,
};

export const LongScrollable: Story = {
  render: () => html`
    <yn-terms-panel aria-label="利用規約">
      <div slot="content">
        ${Array.from({ length: 12 }, (_, i) => html`<p>段落 ${i + 1}: スクロール確認用のダミー文章です。</p>`)}
      </div>
    </yn-terms-panel>
  `,
};
