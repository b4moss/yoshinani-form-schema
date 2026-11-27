import { beforeEach, describe, expect, it } from 'vitest';
import './yn-terms-panel';

describe('yn-terms-panel', () => {
  beforeEach(() => {
    document.body.innerHTML = '';
  });

  it('sets role and tabindex by default', () => {
    document.body.innerHTML = `<yn-terms-panel><p>規約</p></yn-terms-panel>`;
    const el = document.querySelector('yn-terms-panel')!;
    expect(el.getAttribute('role')).toBe('region');
    expect(el.getAttribute('tabindex')).toBe('0');
  });

  it('accepts slot="content"', () => {
    document.body.innerHTML = `
      <yn-terms-panel aria-label="利用規約">
        <div slot="content"><p>本文</p></div>
      </yn-terms-panel>
    `;
    const el = document.querySelector('yn-terms-panel')!;
    expect(el.querySelector('[slot="content"]')?.textContent).toContain('本文');
    expect(el.getAttribute('aria-label')).toBe('利用規約');
  });
});
