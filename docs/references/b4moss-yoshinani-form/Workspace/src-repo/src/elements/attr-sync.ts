import type { YnControl } from './dom';

/** Attributes mirrored from field host to a generated or hybrid control. */
export const FIELD_PROXY_ATTRS = [
  'name',
  'type',
  'required',
  'disabled',
  'value',
  'checked',
  'autocomplete',
  'inputmode',
  'minlength',
  'maxlength',
  'pattern',
  'placeholder',
  'min',
  'max',
  'step',
  'rows',
  'cols',
] as const;

export type FieldProxyAttr = (typeof FIELD_PROXY_ATTRS)[number];

const BOOLEAN_ATTRS = new Set(['required', 'disabled', 'checked']);

/**
 * Sync host attributes onto a control.
 * When `overwrite` is false, skip attributes the author already set on the control
 * (except for generated controls, where callers pass overwrite=true).
 */
export function syncAttrsToControl(
  host: HTMLElement,
  control: YnControl,
  options: { overwrite: boolean; attrs?: readonly string[] } = { overwrite: false },
): void {
  const attrs = options.attrs ?? FIELD_PROXY_ATTRS;
  for (const name of attrs) {
    if (name === 'label') {
      continue;
    }
    if (!options.overwrite && controlHasAuthorAttr(control, name)) {
      continue;
    }
    if (!host.hasAttribute(name)) {
      if (options.overwrite && BOOLEAN_ATTRS.has(name)) {
        control.removeAttribute(name);
        if (name === 'checked' && control instanceof HTMLInputElement) {
          control.checked = false;
        }
        if (name === 'disabled') {
          control.disabled = false;
        }
        if (name === 'required') {
          control.required = false;
        }
      }
      continue;
    }

    const value = host.getAttribute(name);
    if (BOOLEAN_ATTRS.has(name)) {
      control.setAttribute(name, '');
      if (name === 'checked' && control instanceof HTMLInputElement) {
        control.checked = true;
      }
      if (name === 'disabled') {
        control.disabled = true;
      }
      if (name === 'required') {
        control.required = true;
      }
      continue;
    }

    if (value !== null) {
      control.setAttribute(name, value);
      if (name === 'value' && 'value' in control) {
        control.value = value;
      }
    }
  }
}

function controlHasAuthorAttr(control: YnControl, name: string): boolean {
  if (BOOLEAN_ATTRS.has(name)) {
    if (name === 'checked' && control instanceof HTMLInputElement) {
      return control.hasAttribute('checked') || control.defaultChecked;
    }
    return control.hasAttribute(name);
  }
  return control.hasAttribute(name);
}

export function syncFormAttrs(
  host: HTMLElement,
  form: HTMLFormElement,
  overwrite: boolean,
): void {
  for (const name of ['method', 'action', 'enctype', 'target', 'novalidate'] as const) {
    if (!overwrite && form.hasAttribute(name)) {
      continue;
    }
    if (!host.hasAttribute(name)) {
      continue;
    }
    const value = host.getAttribute(name);
    if (name === 'novalidate') {
      form.noValidate = true;
      form.setAttribute('novalidate', '');
      continue;
    }
    if (value !== null) {
      form.setAttribute(name, value);
    }
  }
}
