import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';

const meta: Meta = { title: 'Actions/yn-submit-button' };
export default meta;
type Story = StoryObj;

export const Basic: Story = {
  render: () => html`<yn-submit-button label="送信する"></yn-submit-button>`,
};

export const Submitting: Story = {
  render: () => html`<yn-submit-button label="送信する"></yn-submit-button>`,
  play: async ({ canvasElement }) => {
    const host = canvasElement.querySelector('yn-submit-button') as HTMLElement & {
      lock(): void;
    };
    host?.lock();
  },
};

export const Disabled: Story = {
  render: () => html`<yn-submit-button label="送信する" disabled></yn-submit-button>`,
};
