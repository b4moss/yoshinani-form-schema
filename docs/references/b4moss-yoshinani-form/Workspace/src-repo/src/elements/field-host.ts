import { syncAttrsToControl, FIELD_PROXY_ATTRS } from './attr-sync';
import { isYnControl, queryControl, type YnControl } from './dom';
import {
  applyFieldErrorState,
  nextYnId,
  validateAndShow,
  wireFieldEvents,
} from './field-utils';
import {
  ensureFieldFeedback,
  updateFieldFeedback,
  type FeedbackKind,
} from './field-feedback';
import {
  ensureGeneratedMarker,
  isGenerated,
  queryAssists,
  queryErrorOutput,
  querySlot,
} from './slot-utils';

export type FieldControlKind = 'input' | 'textarea' | 'checkbox' | 'radio';

export type EnsureFieldOptions = {
  kind: FieldControlKind;
  defaultType?: string;
  forceRequired?: boolean;
};

function resolveControl(host: HTMLElement): YnControl | null {
  const slotted = querySlot(host, 'control');
  if (slotted && isYnControl(slotted)) {
    return slotted;
  }
  if (slotted) {
    const nested = queryControl(slotted);
    if (nested) {
      return nested;
    }
  }
  return queryControl(host);
}

function isChoice(control: YnControl): boolean {
  return (
    control instanceof HTMLInputElement &&
    (control.type === 'checkbox' || control.type === 'radio')
  );
}

function ensureControl(
  host: HTMLElement,
  options: EnsureFieldOptions,
): YnControl | null {
  const existing = resolveControl(host);
  if (existing) {
    syncAttrsToControl(host, existing, {
      overwrite: isGenerated(existing),
      attrs: FIELD_PROXY_ATTRS,
    });
    if (options.forceRequired && !existing.required) {
      existing.required = true;
      existing.setAttribute('required', '');
    }
    return existing;
  }

  if (options.kind === 'textarea') {
    const textarea = document.createElement('textarea');
    ensureGeneratedMarker(textarea);
    textarea.slot = 'control';
    syncAttrsToControl(host, textarea, { overwrite: true });
    host.append(textarea);
    return textarea;
  }

  const input = document.createElement('input');
  ensureGeneratedMarker(input);
  input.slot = 'control';
  input.type =
    options.kind === 'checkbox'
      ? 'checkbox'
      : options.kind === 'radio'
        ? 'radio'
        : host.getAttribute('type') || options.defaultType || 'text';
  syncAttrsToControl(host, input, { overwrite: true });
  if (options.forceRequired) {
    input.required = true;
    input.setAttribute('required', '');
  }
  host.append(input);
  return input;
}

function labelText(host: HTMLElement): string {
  const slotted = querySlot(host, 'label');
  if (slotted?.textContent?.trim()) {
    return slotted.textContent.trim();
  }
  return host.getAttribute('label')?.trim() || '';
}

function ensureLabel(host: HTMLElement, control: YnControl): void {
  if (!control.id) {
    control.id = nextYnId('control');
  }

  const wrapping = control.closest('label');
  if (wrapping && host.contains(wrapping)) {
    if (!wrapping.htmlFor && !isChoice(control)) {
      wrapping.htmlFor = control.id;
    }
    return;
  }

  const text = labelText(host);
  if (!text && !querySlot(host, 'label')) {
    return;
  }

  let labelEl = host.querySelector<HTMLLabelElement>(':scope > label');
  if (!labelEl) {
    labelEl = document.createElement('label');
    ensureGeneratedMarker(labelEl);
    host.insertBefore(labelEl, host.firstChild);
  }

  if (isChoice(control)) {
    if (!labelEl.contains(control)) {
      const span = document.createElement('span');
      ensureGeneratedMarker(span);
      span.setAttribute('data-yn-label', '');
      span.textContent = text;
      labelEl.replaceChildren(control, span);
    }
    return;
  }

  if (isGenerated(labelEl) || !labelEl.textContent?.trim()) {
    labelEl.textContent = text;
  }
  labelEl.htmlFor = control.id;
}

function ensureErrorOutput(host: HTMLElement): HTMLElement {
  let errorEl = queryErrorOutput(host);
  if (!errorEl) {
    errorEl = host.querySelector<HTMLElement>('[data-yn-error]');
  }
  if (!errorEl) {
    errorEl = document.createElement('span');
    errorEl.setAttribute('data-yn-error', '');
    ensureGeneratedMarker(errorEl);
    errorEl.hidden = true;
    host.append(errorEl);
  }
  return errorEl;
}

function ensureAssistIds(host: HTMLElement, control: YnControl): void {
  for (const assist of queryAssists(host)) {
    if (!assist.id) {
      assist.id = `${control.id || nextYnId('assist')}-assist`;
    }
  }
}

export function ensureFieldStructure(
  host: HTMLElement,
  options: EnsureFieldOptions,
): YnControl | null {
  const control = ensureControl(host, options);
  if (!control) {
    return null;
  }
  ensureLabel(host, control);
  ensureErrorOutput(host);
  ensureAssistIds(host, control);
  if (options.kind === 'input' || options.kind === 'textarea') {
    ensureFieldFeedback(host, options.kind as FeedbackKind);
    updateFieldFeedback(host);
  }
  if (!host.hasAttribute('data-yn-invalid')) {
    applyFieldErrorState(host, null);
  }
  return control;
}

/** Shared base for field custom elements. */
export class YnFieldElement extends HTMLElement {
  #dispose: (() => void) | null = null;

  protected get fieldOptions(): EnsureFieldOptions {
    return { kind: 'input', defaultType: 'text' };
  }

  static get observedAttributes(): string[] {
    return [...FIELD_PROXY_ATTRS, 'label', 'data-yn-error-message', 'no-counter', 'no-progress'];
  }

  connectedCallback(): void {
    ensureFieldStructure(this, this.fieldOptions);
    this.#dispose?.();
    this.#dispose = wireFieldEvents(this);
  }

  disconnectedCallback(): void {
    this.#dispose?.();
    this.#dispose = null;
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) {
      return;
    }
    ensureFieldStructure(this, this.fieldOptions);
  }

  validate(): boolean {
    ensureFieldStructure(this, this.fieldOptions);
    return validateAndShow(this);
  }

  setError(message: string | null): void {
    applyFieldErrorState(this, message);
  }
}
