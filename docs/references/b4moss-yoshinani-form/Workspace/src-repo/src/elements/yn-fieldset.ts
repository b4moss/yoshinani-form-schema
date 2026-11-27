import { defineElement } from './define-element';
import { ensureGeneratedMarker, isGenerated, querySlot } from './slot-utils';
import {
  ensureFieldsetValidity,
  updateFieldsetValidity,
  wireFieldsetValidity,
} from './field-feedback';

/**
 * Fieldset wrapper with legend (label), optional disabled, and Light DOM content.
 * Schema renderer places children in `[data-yn-fieldset-grid]`.
 */
export class YnFieldset extends HTMLElement {
  #dispose: (() => void) | null = null;

  static get observedAttributes(): string[] {
    return ['label', 'disabled'];
  }

  connectedCallback(): void {
    this.#ensureStructure();
    this.#dispose?.();
    this.#dispose = wireFieldsetValidity(this);
  }

  disconnectedCallback(): void {
    this.#dispose?.();
    this.#dispose = null;
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) {
      return;
    }
    this.#ensureStructure();
  }

  get fieldset(): HTMLFieldSetElement | null {
    return this.querySelector('fieldset');
  }

  #ensureStructure(): void {
    let fieldset = this.fieldset;
    if (!fieldset) {
      fieldset = document.createElement('fieldset');
      ensureGeneratedMarker(fieldset);
      const children = Array.from(this.childNodes);
      for (const child of children) {
        fieldset.append(child);
      }
      this.append(fieldset);
    }

    if (this.hasAttribute('disabled')) {
      fieldset.disabled = true;
    } else if (isGenerated(fieldset)) {
      fieldset.disabled = false;
    }

    const label =
      this.getAttribute('label')?.trim() ||
      querySlot(this, 'label')?.textContent?.trim() ||
      querySlot(fieldset, 'label')?.textContent?.trim() ||
      '';

    let legend = fieldset.querySelector('legend');
    if (label) {
      if (!legend) {
        legend = document.createElement('legend');
        ensureGeneratedMarker(legend);
        fieldset.prepend(legend);
      }
      if (isGenerated(legend) || !legend.textContent?.trim()) {
        // Preserve status node if present.
        const status = legend.querySelector('[data-yn-validity]');
        legend.textContent = label;
        if (status) {
          legend.append(status);
        }
      }
    }
    ensureFieldsetValidity(this);
    if (this.hasAttribute('data-yn-touched')) {
      updateFieldsetValidity(this);
    }
  }
}

defineElement('yn-fieldset', YnFieldset);

declare global {
  interface HTMLElementTagNameMap {
    'yn-fieldset': YnFieldset;
  }
}
