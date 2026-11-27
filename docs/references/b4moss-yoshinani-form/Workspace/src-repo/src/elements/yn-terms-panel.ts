import { defineElement } from './define-element';
import { querySlot } from './slot-utils';

/**
 * Inline scrollable terms panel.
 * Prefer slotted content via slot="content"; otherwise uses light DOM children.
 */
export class YnTermsPanel extends HTMLElement {
  connectedCallback(): void {
    if (!this.hasAttribute('role')) {
      this.setAttribute('role', 'region');
    }
    if (!this.hasAttribute('tabindex')) {
      this.setAttribute('tabindex', '0');
    }
    const content = querySlot(this, 'content');
    if (content && !this.hasAttribute('aria-label') && !this.hasAttribute('aria-labelledby')) {
      // Keep author-provided labelling; content slot is structural only.
    }
  }
}

defineElement('yn-terms-panel', YnTermsPanel);

declare global {
  interface HTMLElementTagNameMap {
    'yn-terms-panel': YnTermsPanel;
  }
}
