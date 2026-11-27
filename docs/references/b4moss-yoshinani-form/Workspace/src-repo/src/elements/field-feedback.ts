import { ensureGeneratedMarker } from './slot-utils';
import { queryControl } from './dom';
import type { YnControl } from './dom';
import { clearValidityIcon, setValidityIcon } from './validity-icon';

export type FeedbackKind = 'input' | 'textarea';

function isTextControl(control: YnControl | null): control is HTMLInputElement | HTMLTextAreaElement {
  return control instanceof HTMLInputElement || control instanceof HTMLTextAreaElement;
}

function supportsFeedback(host: HTMLElement): boolean {
  const tag = host.localName;
  return tag === 'yn-text-field' || tag === 'yn-textarea-field';
}

function counterEnabled(host: HTMLElement): boolean {
  return !host.hasAttribute('no-counter');
}

function progressEnabled(host: HTMLElement): boolean {
  return !host.hasAttribute('no-progress');
}

function isTouched(host: HTMLElement): boolean {
  return host.hasAttribute('data-yn-touched');
}

export function markFieldTouched(host: HTMLElement): void {
  host.setAttribute('data-yn-touched', '');
}

function maxLengthOf(control: HTMLInputElement | HTMLTextAreaElement): number | null {
  const raw = control.getAttribute('maxlength');
  if (raw === null || raw === '') {
    return null;
  }
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

function minLengthOf(control: HTMLInputElement | HTMLTextAreaElement): number | null {
  const raw = control.getAttribute('minlength');
  if (raw === null || raw === '') {
    return null;
  }
  const n = Number(raw);
  return Number.isFinite(n) && n >= 0 ? n : null;
}

/**
 * Ensure counter / progress / validity UI nodes for text fields.
 */
export function ensureFieldFeedback(host: HTMLElement, kind: FeedbackKind): void {
  if (!supportsFeedback(host)) {
    return;
  }

  let meta = host.querySelector<HTMLElement>(':scope > [data-yn-feedback]');
  if (!meta) {
    meta = document.createElement('div');
    meta.setAttribute('data-yn-feedback', '');
    ensureGeneratedMarker(meta);
    host.append(meta);
  }

  let counter = meta.querySelector<HTMLElement>('[data-yn-counter]');
  if (!counter) {
    counter = document.createElement('span');
    counter.setAttribute('data-yn-counter', '');
    ensureGeneratedMarker(counter);
    counter.hidden = true;
    meta.append(counter);
  }

  let status = meta.querySelector<HTMLElement>('[data-yn-validity]');
  if (!status) {
    status = document.createElement('span');
    status.setAttribute('data-yn-validity', '');
    ensureGeneratedMarker(status);
    status.hidden = true;
    status.setAttribute('aria-hidden', 'true');
    meta.append(status);
  }

  if (kind === 'textarea') {
    let progress = host.querySelector<HTMLElement>(':scope > [data-yn-progress]');
    if (!progress) {
      progress = document.createElement('div');
      progress.setAttribute('data-yn-progress', '');
      ensureGeneratedMarker(progress);
      progress.hidden = true;
      const bar = document.createElement('div');
      bar.setAttribute('data-yn-progress-bar', '');
      ensureGeneratedMarker(bar);
      progress.append(bar);
      // Place before error / feedback when possible.
      const feedback = host.querySelector(':scope > [data-yn-feedback]');
      if (feedback) {
        host.insertBefore(progress, feedback);
      } else {
        host.append(progress);
      }
    }
  }
}

/**
 * Refresh counter, progress, and validity icon from the current control value.
 */
export function updateFieldFeedback(host: HTMLElement): void {
  if (!supportsFeedback(host)) {
    return;
  }

  const control = queryControl(host);
  if (!isTextControl(control)) {
    return;
  }

  const kind: FeedbackKind = control instanceof HTMLTextAreaElement ? 'textarea' : 'input';
  ensureFieldFeedback(host, kind);

  const meta = host.querySelector<HTMLElement>(':scope > [data-yn-feedback]');
  const counter = meta?.querySelector<HTMLElement>('[data-yn-counter]');
  const status = meta?.querySelector<HTMLElement>('[data-yn-validity]');
  const progress = host.querySelector<HTMLElement>(':scope > [data-yn-progress]');
  const bar = progress?.querySelector<HTMLElement>('[data-yn-progress-bar]');

  const length = control.value.length;
  const max = maxLengthOf(control);
  const min = minLengthOf(control);
  const touched = isTouched(host);
  const valid = control.checkValidity();

  if (counter) {
    const showCounter = counterEnabled(host) && max !== null;
    counter.hidden = !showCounter;
    if (showCounter) {
      counter.textContent = `${length}/${max}`;
      const tooShort = min !== null && length < min && (length > 0 || control.required);
      if (touched && tooShort) {
        counter.setAttribute('data-yn-counter-invalid', '');
      } else {
        counter.removeAttribute('data-yn-counter-invalid');
      }
    } else {
      counter.textContent = '';
      counter.removeAttribute('data-yn-counter-invalid');
    }
  }

  if (progress && bar) {
    const showProgress = kind === 'textarea' && progressEnabled(host) && max !== null;
    progress.hidden = !showProgress;
    if (showProgress && max > 0) {
      const pct = Math.min(100, Math.round((length / max) * 100));
      bar.style.width = `${pct}%`;
      progress.setAttribute('aria-valuenow', String(length));
      progress.setAttribute('aria-valuemin', '0');
      progress.setAttribute('aria-valuemax', String(max));
      progress.setAttribute('aria-label', '文字数');
      progress.setAttribute('role', 'progressbar');
    } else {
      bar.style.width = '0%';
      progress.removeAttribute('aria-valuenow');
      progress.removeAttribute('aria-valuemin');
      progress.removeAttribute('aria-valuemax');
      progress.removeAttribute('aria-label');
      progress.removeAttribute('role');
    }
  }

  if (status) {
    if (!touched || control.disabled) {
      status.hidden = true;
      clearValidityIcon(status);
    } else {
      status.hidden = false;
      setValidityIcon(status, valid ? 'valid' : 'invalid');
    }
  }
}

/**
 * Aggregate validity icon on fieldset legend (after focus leaves the fieldset).
 */
export function ensureFieldsetValidity(host: HTMLElement): HTMLElement | null {
  const fieldset = host.querySelector('fieldset');
  if (!fieldset) {
    return null;
  }
  const legend = fieldset.querySelector('legend');
  if (!legend) {
    return null;
  }
  let status = legend.querySelector<HTMLElement>('[data-yn-validity]');
  if (!status) {
    status = document.createElement('span');
    status.setAttribute('data-yn-validity', '');
    ensureGeneratedMarker(status);
    status.hidden = true;
    status.setAttribute('aria-hidden', 'true');
    legend.append(status);
  }
  return status;
}

export function updateFieldsetValidity(host: HTMLElement, force = false): void {
  const status = ensureFieldsetValidity(host);
  if (!status) {
    return;
  }
  const fieldset = host.querySelector('fieldset');
  if (fieldset?.disabled) {
    status.hidden = true;
    clearValidityIcon(status);
    return;
  }
  const touched = host.hasAttribute('data-yn-touched') || force;
  if (!touched) {
    status.hidden = true;
    clearValidityIcon(status);
    return;
  }

  const controls = host.querySelectorAll('input, textarea, select');
  let hasEnabled = false;
  let allValid = true;
  for (const el of controls) {
    if (!(el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLSelectElement)) {
      continue;
    }
    if (el.disabled) {
      continue;
    }
    if (el instanceof HTMLInputElement && (el.type === 'hidden' || el.type === 'submit' || el.type === 'button')) {
      continue;
    }
    hasEnabled = true;
    if (!el.checkValidity()) {
      allValid = false;
      break;
    }
  }

  if (!hasEnabled) {
    status.hidden = true;
    return;
  }

  status.hidden = false;
  setValidityIcon(status, allValid ? 'valid' : 'invalid');
}

export function wireFieldsetValidity(host: HTMLElement): () => void {
  const onFocusOut = (event: FocusEvent): void => {
    const next = event.relatedTarget;
    if (next instanceof Node && host.contains(next)) {
      return;
    }
    host.setAttribute('data-yn-touched', '');
    updateFieldsetValidity(host);
  };

  const onInput = (): void => {
    if (host.hasAttribute('data-yn-touched')) {
      updateFieldsetValidity(host);
    }
  };

  host.addEventListener('focusout', onFocusOut);
  host.addEventListener('input', onInput);
  host.addEventListener('change', onInput);
  return () => {
    host.removeEventListener('focusout', onFocusOut);
    host.removeEventListener('input', onInput);
    host.removeEventListener('change', onInput);
  };
}
