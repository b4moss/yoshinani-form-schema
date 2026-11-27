import { defineElement } from './define-element';
import { YnFieldElement, type EnsureFieldOptions } from './field-host';

export class YnSmartRadio extends YnFieldElement {
  protected override get fieldOptions(): EnsureFieldOptions {
    return { kind: 'radio' };
  }
}

defineElement('yn-smart-radio', YnSmartRadio);

declare global {
  interface HTMLElementTagNameMap {
    'yn-smart-radio': YnSmartRadio;
  }
}
