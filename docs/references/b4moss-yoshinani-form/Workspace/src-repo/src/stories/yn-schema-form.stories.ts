import type { Meta, StoryObj } from '@storybook/web-components';
import { html } from 'lit';
import { createForm } from '../renderer/create-form';

const meta: Meta = { title: 'Schema/renderForm' };
export default meta;
type Story = StoryObj;

const schema = {
  type: 'object' as const,
  properties: {
    name: { type: 'string' as const, title: '氏名' },
    agree: { type: 'boolean' as const, title: '同意' },
  },
  required: ['name', 'agree'],
};

const uiSchema = {
  fields: {
    name: { full: true },
    agree: { widget: 'terms-checkbox' as const },
  },
  submit: { label: '送信' },
  form: { method: 'post', action: '#' },
};

export const Basic: Story = {
  render: () => {
    const container = document.createElement('div');
    container.append(createForm(schema, uiSchema));
    return html`${container}`;
  },
};

export const WithAsyncSubmit: Story = {
  render: () => {
    const container = document.createElement('div');
    const form = createForm(schema, uiSchema, { initialData: { name: '太郎' } });
    form.addEventListener('yn-submit', ((event: CustomEvent) => {
      event.preventDefault();
      event.detail.respondWith(new Promise((r) => setTimeout(r, 500)));
    }) as EventListener);
    container.append(form);
    return html`${container}`;
  },
};
