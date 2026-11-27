/**
 * Safely define a custom element. Re-registration is a no-op.
 */
export function defineElement(
  tagName: string,
  constructor: CustomElementConstructor,
): void {
  if (customElements.get(tagName)) {
    return;
  }
  customElements.define(tagName, constructor);
}
