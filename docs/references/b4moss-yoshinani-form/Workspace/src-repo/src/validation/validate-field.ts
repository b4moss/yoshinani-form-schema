import type { YnControl } from '../elements/dom';
import { resolveErrorMessage } from './error-message';

export type FieldValidationResult =
  | { ok: true }
  | { ok: false; message: string };

/**
 * Validate a single native control via Constraint Validation API.
 */
export function validateControl(
  control: YnControl,
  fieldHost?: HTMLElement | null,
): FieldValidationResult {
  if (control.disabled) {
    return { ok: true };
  }
  const valid = control.checkValidity();
  if (valid) {
    return { ok: true };
  }
  return {
    ok: false,
    message: resolveErrorMessage(control, fieldHost),
  };
}
