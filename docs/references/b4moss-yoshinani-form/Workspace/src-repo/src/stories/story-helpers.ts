import { html, type TemplateResult } from 'lit';

export function afterRender(fn: (root: HTMLElement) => void) {
  return (story: () => TemplateResult) => {
    const result = story();
    queueMicrotask(() => {
      const root = document.querySelector('#storybook-root') as HTMLElement | null;
      if (root) {
        fn(root);
      }
    });
    return result;
  };
}

export const fieldWrap = (content: TemplateResult) => html`
  <div style="max-width: 24rem">${content}</div>
`;
