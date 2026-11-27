import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = { title: 'Layout/yn-fieldset' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => html`
    <yn-fieldset label="基本情報">
      <div data-yn-fieldset-grid>
        <yn-text-field name="a" label="項目A"></yn-text-field>
        <yn-text-field name="b" label="項目B"></yn-text-field>
      </div>
    </yn-fieldset>
  `,
};

export const ResponsiveGrid: Story = {
  render: () => html`
    <yn-fieldset label="住所">
      <div data-yn-fieldset-grid>
        <yn-text-field name="zip" label="郵便番号"></yn-text-field>
        <yn-text-field name="pref" label="都道府県"></yn-text-field>
        <yn-text-field name="city" label="市区町村" data-yn-full></yn-text-field>
      </div>
    </yn-fieldset>
  `,
};

export const AggregateValidity: Story = {
  render: () => html`
    <div style="display: grid; gap: 1.5rem">
      <yn-fieldset label="住所（invalid）">
        <div data-yn-fieldset-grid>
          <yn-text-field name="zip" label="郵便番号" required></yn-text-field>
          <yn-text-field name="city" label="市区町村" required></yn-text-field>
        </div>
      </yn-fieldset>
      <yn-fieldset label="住所（valid）">
        <div data-yn-fieldset-grid>
          <yn-text-field name="zip2" label="郵便番号" required value="1000001"></yn-text-field>
          <yn-text-field name="city2" label="市区町村" required value="千代田区"></yn-text-field>
        </div>
      </yn-fieldset>
    </div>
  `,
  play: async ({ canvasElement }) => {
    for (const fieldset of canvasElement.querySelectorAll('yn-fieldset')) {
      const inputs = fieldset.querySelectorAll('input');
      const last = inputs[inputs.length - 1];
      last?.dispatchEvent(new FocusEvent('focusout', { bubbles: true }));
    }
  },
};

export const Disabled: Story = {
  render: () => html`
    <yn-fieldset label="無効" disabled>
      <yn-text-field name="a" label="項目A" value="x"></yn-text-field>
    </yn-fieldset>
  `,
};
