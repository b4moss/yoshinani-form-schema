import { defineElement } from './define-element';
import { syncFormAttrs } from './attr-sync';
import { isYnControl, type YnControl } from './dom';
import { applyFieldErrorState, nextYnId } from './field-utils';
import { ensureGeneratedMarker, isGenerated, querySlot } from './slot-utils';
import { validateControl } from '../validation/validate-field';
import {
  findControlByName,
  formDataToObject,
  validateAgainstSchema,
} from '../schema/validate-schema';
import { getBoundSchema } from '../schema/form-binding';
import type { YnSubmitButton } from './yn-submit-button';
import { markFieldTouched, updateFieldsetValidity } from './field-feedback';
export type YnFormErrorItem = {
  control: YnControl;
  message: string;
  label: string;
  host: HTMLElement | null;
};

export type YnSubmitDetail = {
  form: HTMLFormElement;
  formData: FormData;
  submitter: HTMLElement | null;
  respondWith: (promise: PromiseLike<unknown>) => void;
};

const FIELD_HOST_SELECTOR = [
  'yn-text-field',
  'yn-textarea-field',
  'yn-smart-checkbox',
  'yn-smart-radio',
  'yn-terms-checkbox',
].join(',');

const FORM_PROXY_ATTRS = ['method', 'action', 'enctype', 'target', 'novalidate'] as const;

function findFieldHost(control: YnControl): HTMLElement | null {
  return control.closest<HTMLElement>(FIELD_HOST_SELECTOR);
}

function cssEscape(value: string): string {
  if (typeof CSS !== 'undefined' && typeof CSS.escape === 'function') {
    return CSS.escape(value);
  }
  return value.replace(/["\\]/g, '\\$&');
}

function controlLabel(control: YnControl): string {
  const host = findFieldHost(control);
  const hostLabel = host?.getAttribute('label')?.trim();
  if (hostLabel) {
    return hostLabel;
  }
  const slotted = host ? querySlot(host, 'label') : null;
  if (slotted?.textContent?.trim()) {
    return slotted.textContent.trim();
  }
  if (control.id) {
    const label = control.ownerDocument.querySelector(
      `label[for="${cssEscape(control.id)}"]`,
    );
    if (label?.textContent?.trim()) {
      return label.textContent.trim();
    }
  }
  const wrapping = control.closest('label');
  if (wrapping?.textContent?.trim()) {
    return wrapping.textContent.trim().replace(/\s+/g, ' ');
  }
  return control.getAttribute('name') || control.id || '未指定の項目';
}

function shouldValidateControl(control: YnControl): boolean {
  if (control.disabled) {
    return false;
  }
  if (control instanceof HTMLInputElement) {
    if (
      control.type === 'hidden' ||
      control.type === 'submit' ||
      control.type === 'button' ||
      control.type === 'reset' ||
      control.type === 'image'
    ) {
      return false;
    }
  }
  return true;
}

function buildFormData(form: HTMLFormElement, event: Event): FormData {
  const submitter = 'submitter' in event ? (event as SubmitEvent).submitter : null;
  try {
    // Some environments support the submitter argument.
    return new FormData(form, submitter ?? undefined);
  } catch {
    return new FormData(form);
  }
}

/**
 * Form wrapper that integrates Constraint Validation with field errors and a summary list.
 */
export class YnForm extends HTMLElement {
  #boundForm: HTMLFormElement | null = null;

  #onSubmit = (event: Event): void => {
    const form = this.form;
    if (!form || event.target !== form) {
      return;
    }

    const errors = this.validateAll();
    if (errors.length > 0) {
      event.preventDefault();
      event.stopPropagation();
      this.focusFirstError(errors);
      return;
    }

    let response: PromiseLike<unknown> | null = null;
    let respondCalled = false;
    const submitter =
      'submitter' in event ? ((event as SubmitEvent).submitter as HTMLElement | null) : null;
    const formData = buildFormData(form, event);

    const detail: YnSubmitDetail = {
      form,
      formData,
      submitter,
      respondWith: (promise: PromiseLike<unknown>) => {
        if (respondCalled) {
          throw new Error('respondWith may only be called once per yn-submit');
        }
        respondCalled = true;
        response = promise;
      },
    };

    const ynEvent = new CustomEvent<YnSubmitDetail>('yn-submit', {
      bubbles: true,
      composed: true,
      cancelable: true,
      detail,
    });
    this.dispatchEvent(ynEvent);

    if (response) {
      event.preventDefault();
      event.stopPropagation();
      this.lockSubmitButtons();
      void Promise.resolve(response).then(
        () => {
          this.unlockSubmitButtons();
        },
        () => {
          this.unlockSubmitButtons();
        },
      );
      return;
    }

    if (ynEvent.defaultPrevented) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  static get observedAttributes(): string[] {
    return [...FORM_PROXY_ATTRS];
  }

  connectedCallback(): void {
    this.#ensureForm();
    this.#bindForm();
  }

  disconnectedCallback(): void {
    this.#unbindForm();
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) {
      return;
    }
    this.#ensureForm();
    this.#bindForm();
  }

  /** Nested or generated native form element. */
  get form(): HTMLFormElement | null {
    return this.querySelector('form');
  }

  #ensureForm(): HTMLFormElement {
    let form = this.form;
    if (!form) {
      form = document.createElement('form');
      ensureGeneratedMarker(form);
      const children = Array.from(this.childNodes);
      for (const child of children) {
        form.append(child);
      }
      this.append(form);
    }
    syncFormAttrs(this, form, isGenerated(form));
    form.noValidate = true;
    return form;
  }

  /** Existing summary host only; does not create one. */
  #findSummaryHost(): HTMLElement | null {
    const form = this.form;
    return (
      querySlot(this, 'summary') ??
      (form ? querySlot(form, 'summary') : null) ??
      form?.querySelector<HTMLElement>('[data-yn-error-summary]') ??
      this.querySelector<HTMLElement>('[data-yn-error-summary]')
    );
  }

  /** Create summary host only when an author explicitly renders a summary. */
  #ensureSummaryHost(form: HTMLFormElement): HTMLElement {
    const existing = this.#findSummaryHost();
    if (existing) {
      if (!existing.hasAttribute('data-yn-error-summary')) {
        existing.setAttribute('data-yn-error-summary', '');
      }
      return existing;
    }
    const host = document.createElement('div');
    host.setAttribute('data-yn-error-summary', '');
    host.slot = 'summary';
    ensureGeneratedMarker(host);
    form.prepend(host);
    return host;
  }

  #bindForm(): void {
    const form = this.form;
    if (!form) {
      return;
    }
    if (this.#boundForm) {
      this.#boundForm.removeEventListener('submit', this.#onSubmit, true);
    }
    form.addEventListener('submit', this.#onSubmit, true);
    this.#boundForm = form;
  }

  #unbindForm(): void {
    this.#boundForm?.removeEventListener('submit', this.#onSubmit, true);
    this.#boundForm = null;
  }

  lockSubmitButtons(): void {
    for (const button of this.querySelectorAll('yn-submit-button')) {
      (button as YnSubmitButton).lock();
    }
  }

  unlockSubmitButtons(): void {
    for (const button of this.querySelectorAll('yn-submit-button')) {
      (button as YnSubmitButton).unlock();
    }
  }

  /** Validate all controls, update field errors, and return invalid items. */
  validateAll(): YnFormErrorItem[] {
    const form = this.#ensureForm();
    const errors: YnFormErrorItem[] = [];
    const seenRadioGroups = new Set<string>();
    const seenNames = new Set<string>();

    for (const el of form.elements) {
      if (!isYnControl(el) || !shouldValidateControl(el)) {
        continue;
      }

      if (el instanceof HTMLInputElement && el.type === 'radio') {
        const key = el.name || el.id;
        if (seenRadioGroups.has(key)) {
          continue;
        }
        seenRadioGroups.add(key);
      }

      const host = findFieldHost(el);
      if (host) {
        markFieldTouched(host);
      }
      const result = validateControl(el, host);
      if (result.ok) {
        if (host) {
          applyFieldErrorState(host, null);
        }
        continue;
      }

      if (host) {
        applyFieldErrorState(host, result.message);
      }

      const name = el.getAttribute('name');
      if (name) {
        seenNames.add(name);
      }

      errors.push({
        control: el,
        message: result.message,
        label: controlLabel(el),
        host,
      });
    }

    const schema = getBoundSchema(this);
    if (schema) {
      const data = formDataToObject(new FormData(form));
      for (const schemaError of validateAgainstSchema(schema, data)) {
        if (seenNames.has(schemaError.name)) {
          continue;
        }
        const control = findControlByName(form, schemaError.name);
        if (!control) {
          continue;
        }
        const host = findFieldHost(control);
        if (host) {
          applyFieldErrorState(host, schemaError.message);
        }
        errors.push({
          control,
          message: schemaError.message,
          label: controlLabel(control),
          host,
        });
      }
    }

    for (const fieldset of this.querySelectorAll('yn-fieldset')) {
      fieldset.setAttribute('data-yn-touched', '');
      updateFieldsetValidity(fieldset as HTMLElement, true);
    }

    return errors;
  }

  renderErrorSummary(errors: YnFormErrorItem[]): void {
    const form = this.#ensureForm();
    const host = this.#ensureSummaryHost(form);
    if (errors.length === 0) {
      host.replaceChildren();
      return;
    }

    const box = document.createElement('div');
    box.setAttribute('data-yn-error-summary-box', '');
    box.setAttribute('role', 'alert');
    box.setAttribute('tabindex', '-1');
    box.id = nextYnId('summary');

    const heading = document.createElement('strong');
    heading.textContent = '入力内容を確認してください。';

    const list = document.createElement('ul');
    list.setAttribute('data-yn-error-summary-list', '');

    for (const item of errors) {
      const li = document.createElement('li');
      const button = document.createElement('button');
      button.type = 'button';
      button.setAttribute('data-yn-error-summary-link', '');
      button.textContent = `${item.label}: ${item.message}`;
      button.addEventListener('click', () => {
        item.control.focus();
        if (typeof item.control.scrollIntoView === 'function') {
          item.control.scrollIntoView({ block: 'center', behavior: 'smooth' });
        }
      });
      li.append(button);
      list.append(li);
    }

    box.append(heading, list);
    host.replaceChildren(box);
    box.focus();
  }

  clearErrorSummary(): void {
    this.#findSummaryHost()?.replaceChildren();
  }

  focusFirstError(errors: YnFormErrorItem[]): void {
    const first = errors[0];
    if (!first) {
      return;
    }
    first.control.focus();
  }
}

defineElement('yn-form', YnForm);

declare global {
  interface HTMLElementTagNameMap {
    'yn-form': YnForm;
  }
}
