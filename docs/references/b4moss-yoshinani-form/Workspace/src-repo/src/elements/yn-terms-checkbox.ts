import { defineElement } from './define-element';
import { YnFieldElement, type EnsureFieldOptions } from './field-host';

export class YnTermsCheckbox extends YnFieldElement {
  protected override get fieldOptions(): EnsureFieldOptions {
    return { kind: 'checkbox', forceRequired: true };
  }
}

defineElement('yn-terms-checkbox', YnTermsCheckbox);

declare global {
  interface HTMLElementTagNameMap {
    'yn-terms-checkbox': YnTermsCheckbox;
  }
}
