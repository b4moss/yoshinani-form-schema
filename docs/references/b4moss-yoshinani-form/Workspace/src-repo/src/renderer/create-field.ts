import type { NormalizedProperty } from '../schema/types';
import type { NormalizedUiField } from '../ui-schema/types';
import '../elements/yn-text-field';
import '../elements/yn-textarea-field';
import '../elements/yn-smart-checkbox';
import '../elements/yn-smart-radio';
import '../elements/yn-terms-checkbox';
import '../elements/yn-fieldset';

function appendAssists(host: HTMLElement, assists: string[]): void {
  for (const text of assists) {
    const p = document.createElement('p');
    p.slot = 'assist';
    p.textContent = text;
    host.append(p);
  }
}

function applyFeedbackFlags(el: HTMLElement, ui: NormalizedUiField): void {
  if (!ui.counter) {
    el.setAttribute('no-counter', '');
  }
  if (!ui.progress) {
    el.setAttribute('no-progress', '');
  }
}

function setInitialValue(host: HTMLElement, value: unknown): void {
  if (value === undefined || value === null) {
    return;
  }
  if (typeof value === 'boolean') {
    if (value) {
      host.setAttribute('checked', '');
    }
    return;
  }
  host.setAttribute('value', String(value));
}

/**
 * Create a yn-* field element from schema + ui field config.
 */
export function createField(
  prop: NormalizedProperty,
  ui: NormalizedUiField,
  initialData?: Record<string, unknown>,
): HTMLElement {
  const label = ui.label ?? prop.title;
  const initial = initialData?.[prop.name] ?? prop.defaultValue;

  if (ui.widget === 'textarea') {
    const el = document.createElement('yn-textarea-field');
    el.setAttribute('name', prop.name);
    el.setAttribute('label', label);
    if (prop.required) el.setAttribute('required', '');
    if (ui.disabled) el.setAttribute('disabled', '');
    if (prop.minLength !== undefined) el.setAttribute('minlength', String(prop.minLength));
    if (prop.maxLength !== undefined) el.setAttribute('maxlength', String(prop.maxLength));
    if (prop.pattern) el.setAttribute('pattern', prop.pattern);
    if (ui.full) el.setAttribute('data-yn-full', '');
    applyFeedbackFlags(el, ui);
    setInitialValue(el, initial);
    appendAssists(el, ui.assists);
    if (prop.required) {
      const err = document.createElement('span');
      err.slot = 'error';
      err.setAttribute('data-yn-when', 'valueMissing');
      err.textContent = `${label}は必須です`;
      el.append(err);
    }
    return el;
  }

  if (ui.widget === 'checkbox' || ui.widget === 'terms-checkbox') {
    const tag = ui.widget === 'terms-checkbox' ? 'yn-terms-checkbox' : 'yn-smart-checkbox';
    const el = document.createElement(tag);
    el.setAttribute('name', prop.name);
    el.setAttribute('label', label);
    el.setAttribute('value', 'true');
    if (prop.required || ui.widget === 'terms-checkbox') el.setAttribute('required', '');
    if (ui.disabled) el.setAttribute('disabled', '');
    if (ui.full) el.setAttribute('data-yn-full', '');
    setInitialValue(el, initial);
    appendAssists(el, ui.assists);
    const err = document.createElement('span');
    err.slot = 'error';
    err.setAttribute('data-yn-when', 'valueMissing');
    err.textContent = `${label}は必須です`;
    el.append(err);
    return el;
  }

  if (ui.widget === 'radio' || (prop.enumValues && prop.enumValues.length > 0)) {
    const wrap = document.createElement('yn-fieldset');
    wrap.setAttribute('data-yn-radio-group', '');
    wrap.setAttribute('label', label);
    if (ui.full) wrap.setAttribute('data-yn-full', '');
    if (prop.required) wrap.setAttribute('data-yn-required', '');

    const fieldset = document.createElement('fieldset');
    if (ui.disabled) fieldset.disabled = true;

    const legend = document.createElement('legend');
    legend.setAttribute('data-yn-radio-legend', '');
    legend.textContent = label;
    fieldset.append(legend);

    const options = document.createElement('div');
    options.setAttribute('data-yn-radio-options', '');
    const values = prop.enumValues ?? [];
    values.forEach((value, index) => {
      const el = document.createElement('yn-smart-radio');
      el.setAttribute('name', prop.name);
      el.setAttribute('value', value);
      el.setAttribute('label', value);
      if (prop.required && index === 0) el.setAttribute('required', '');
      if (ui.disabled) el.setAttribute('disabled', '');
      if (initial !== undefined && String(initial) === value) {
        el.setAttribute('checked', '');
      }
      options.append(el);
    });
    fieldset.append(options);
    wrap.append(fieldset);
    return wrap;
  }

  const el = document.createElement('yn-text-field');
  el.setAttribute('name', prop.name);
  el.setAttribute('label', label);
  if (ui.widget === 'email' || prop.format === 'email') {
    el.setAttribute('type', 'email');
  } else if (ui.widget === 'uri' || prop.format === 'uri') {
    el.setAttribute('type', 'url');
  } else {
    el.setAttribute('type', 'text');
  }
  if (prop.required) el.setAttribute('required', '');
  if (ui.disabled) el.setAttribute('disabled', '');
  if (prop.minLength !== undefined) el.setAttribute('minlength', String(prop.minLength));
  if (prop.maxLength !== undefined) el.setAttribute('maxlength', String(prop.maxLength));
  if (prop.pattern) el.setAttribute('pattern', prop.pattern);
  if (ui.full) el.setAttribute('data-yn-full', '');
  applyFeedbackFlags(el, ui);
  setInitialValue(el, initial);
  appendAssists(el, ui.assists);
  if (prop.required) {
    const err = document.createElement('span');
    err.slot = 'error';
    err.setAttribute('data-yn-when', 'valueMissing');
    err.textContent = `${label}は必須です`;
    el.append(err);
  }
  if (prop.format === 'email' || ui.widget === 'email') {
    const err = document.createElement('span');
    err.slot = 'error';
    err.setAttribute('data-yn-when', 'typeMismatch');
    err.textContent = `${label}の形式が正しくありません`;
    el.append(err);
  }
  return el;
}
