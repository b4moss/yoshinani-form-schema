import type { YnControl } from './dom';
import { queryControl } from './dom';
import { queryAssists, queryErrorOutput } from './slot-utils';
import { validateControl } from '../validation/validate-field';
import { markFieldTouched, updateFieldFeedback } from './field-feedback';

let idCounter = 0;

export function nextYnId(prefix: string): string {
  idCounter += 1;
  return `yn-${prefix}-${idCounter}`;
}

export function ensureErrorId(errorEl: HTMLElement, control: YnControl): string {
  if (!errorEl.id) {
    errorEl.id = `${control.id || nextYnId('error')}-error`;
  }
  return errorEl.id;
}

export function setDescribedBy(control: YnControl, ids: string[]): void {
  const unique = [...new Set(ids.filter(Boolean))];
  if (unique.length === 0) {
    control.removeAttribute('aria-describedby');
    return;
  }
  control.setAttribute('aria-describedby', unique.join(' '));
}

export function collectDescribedByIds(
  host: HTMLElement,
  control: YnControl,
  errorEl: HTMLElement | null,
  hasError: boolean,
): string[] {
  const ids: string[] = [];
  const existing = control.getAttribute('aria-describedby');
  if (existing) {
    for (const id of existing.split(/\s+/)) {
      if (id && id !== errorEl?.id) {
        ids.push(id);
      }
    }
  }
  for (const assist of queryAssists(host)) {
    if (!assist.id) {
      assist.id = `${control.id || nextYnId('assist')}-assist`;
    }
    if (!ids.includes(assist.id)) {
      ids.push(assist.id);
    }
  }
  if (hasError && errorEl) {
    const errorId = ensureErrorId(errorEl, control);
    if (!ids.includes(errorId)) {
      ids.push(errorId);
    }
  }
  return ids;
}

export function applyFieldErrorState(
  host: HTMLElement,
  message: string | null,
): void {
  const control = queryControl(host);
  const errorEl = queryErrorOutput(host) ?? host.querySelector<HTMLElement>('[data-yn-error]');
  if (!control) {
    return;
  }

  if (!message) {
    host.removeAttribute('data-yn-invalid');
    control.removeAttribute('aria-invalid');
    if (errorEl) {
      errorEl.textContent = '';
      errorEl.hidden = true;
    }
    setDescribedBy(control, collectDescribedByIds(host, control, errorEl, false));
    updateFieldFeedback(host);
    return;
  }

  host.setAttribute('data-yn-invalid', '');
  control.setAttribute('aria-invalid', 'true');
  if (errorEl) {
    errorEl.hidden = false;
    errorEl.textContent = message;
    ensureErrorId(errorEl, control);
  }
  setDescribedBy(control, collectDescribedByIds(host, control, errorEl, true));
  updateFieldFeedback(host);
}

export function validateAndShow(host: HTMLElement): boolean {
  const control = queryControl(host);
  if (!control) {
    return true;
  }
  markFieldTouched(host);
  const result = validateControl(control, host);
  if (result.ok) {
    applyFieldErrorState(host, null);
    return true;
  }
  applyFieldErrorState(host, result.message);
  return false;
}

export function wireFieldEvents(host: HTMLElement): () => void {
  const onBlur = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !host.contains(target)) {
      return;
    }
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target instanceof HTMLSelectElement
    ) {
      validateAndShow(host);
    }
  };

  const onInput = (event: Event): void => {
    const target = event.target;
    if (!(target instanceof HTMLElement) || !host.contains(target)) {
      return;
    }
    updateFieldFeedback(host);
    if (!host.hasAttribute('data-yn-touched') && !host.hasAttribute('data-yn-invalid')) {
      return;
    }
    validateAndShow(host);
  };

  host.addEventListener('focusout', onBlur);
  host.addEventListener('input', onInput);
  return () => {
    host.removeEventListener('focusout', onBlur);
    host.removeEventListener('input', onInput);
  };
}
