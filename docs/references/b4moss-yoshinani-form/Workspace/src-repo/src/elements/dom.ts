export type YnControl =
  | HTMLInputElement
  | HTMLTextAreaElement
  | HTMLSelectElement;

export function isYnControl(el: Element | null | undefined): el is YnControl {
  return (
    el instanceof HTMLInputElement ||
    el instanceof HTMLTextAreaElement ||
    el instanceof HTMLSelectElement
  );
}

export function queryControl(root: ParentNode): YnControl | null {
  const el = root.querySelector('input, textarea, select');
  return isYnControl(el) ? el : null;
}

export function queryControls(root: ParentNode): YnControl[] {
  return Array.from(root.querySelectorAll('input, textarea, select')).filter(isYnControl);
}

export function getAssociatedForm(el: HTMLElement): HTMLFormElement | null {
  if (el instanceof HTMLInputElement || el instanceof HTMLTextAreaElement || el instanceof HTMLButtonElement) {
    return el.form;
  }
  return el.closest('form');
}
