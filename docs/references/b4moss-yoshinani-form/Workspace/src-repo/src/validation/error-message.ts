import type { YnControl } from '../elements/dom';
import { queryErrorSources } from '../elements/slot-utils';

/** ValidityState keys checked in fixed order when multiple flags are true. */
export const VALIDITY_WHEN_KEYS = [
  'valueMissing',
  'typeMismatch',
  'patternMismatch',
  'tooShort',
  'tooLong',
  'rangeUnderflow',
  'rangeOverflow',
  'stepMismatch',
  'badInput',
  'customError',
] as const;

export type ValidityWhenKey = (typeof VALIDITY_WHEN_KEYS)[number];

export function activeValidityKeys(control: YnControl): ValidityWhenKey[] {
  const validity = control.validity;
  return VALIDITY_WHEN_KEYS.filter((key) => validity[key]);
}

function messageFromSlot(el: HTMLElement): string {
  return el.textContent?.trim() ?? '';
}

/**
 * Resolve the error message for a control.
 * Priority:
 * 1. slot="error" with matching data-yn-when
 * 2. generic slot="error" without data-yn-when
 * 3. data-yn-error-message on control / host
 * 4. native validationMessage
 * 5. fallback
 */
export function resolveErrorMessage(
  control: YnControl,
  fieldHost?: HTMLElement | null,
): string {
  if (fieldHost) {
    const sources = queryErrorSources(fieldHost);
    const active = activeValidityKeys(control);
    for (const key of active) {
      const matched = sources.find((el) => el.getAttribute('data-yn-when') === key);
      const text = matched ? messageFromSlot(matched) : '';
      if (text) {
        return text;
      }
    }
    const generic = sources.find((el) => !el.hasAttribute('data-yn-when'));
    const genericText = generic ? messageFromSlot(generic) : '';
    if (genericText) {
      return genericText;
    }
  }

  const fromControl = control.getAttribute('data-yn-error-message');
  if (fromControl) {
    return fromControl;
  }
  const fromHost = fieldHost?.getAttribute('data-yn-error-message');
  if (fromHost) {
    return fromHost;
  }
  return control.validationMessage || '入力内容を確認してください。';
}
