import { defineElement } from './define-element';
import { YnFieldElement, type EnsureFieldOptions } from './field-host';

export class YnTextField extends YnFieldElement {
  protected override get fieldOptions(): EnsureFieldOptions {
    return { kind: 'input', defaultType: 'text' };
  }
}

defineElement('yn-text-field', YnTextField);

declare global {
  interface HTMLElementTagNameMap {
    'yn-text-field': YnTextField;
  }
}
