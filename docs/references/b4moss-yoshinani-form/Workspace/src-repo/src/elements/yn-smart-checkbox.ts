import { defineElement } from './define-element';
import { YnFieldElement, type EnsureFieldOptions } from './field-host';

export class YnSmartCheckbox extends YnFieldElement {
  protected override get fieldOptions(): EnsureFieldOptions {
    return { kind: 'checkbox' };
  }
}

defineElement('yn-smart-checkbox', YnSmartCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'yn-smart-checkbox': YnSmartCheckbox;
  }
}
