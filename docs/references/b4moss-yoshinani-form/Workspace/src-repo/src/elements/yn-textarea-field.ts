import { defineElement } from './define-element';
import { YnFieldElement, type EnsureFieldOptions } from './field-host';

export class YnTextareaField extends YnFieldElement {
  protected override get fieldOptions(): EnsureFieldOptions {
    return { kind: 'textarea' };
  }
}

defineElement('yn-textarea-field', YnTextareaField);

declare global {
  interface HTMLElementTagNameMap {
    'yn-textarea-field': YnTextareaField;
  }
}
