/** Light DOM emulated slot helpers (not Shadow DOM slots). */

export function querySlot(host: HTMLElement, name: string): HTMLElement | null {
  return host.querySelector<HTMLElement>(`:scope > [slot="${name}"]`);
}

export function querySlots(host: HTMLElement, name: string): HTMLElement[] {
  return Array.from(host.querySelectorAll<HTMLElement>(`:scope > [slot="${name}"]`));
}

export function queryAssists(host: HTMLElement): HTMLElement[] {
  const slotted = querySlots(host, 'assist');
  if (slotted.length > 0) {
    return slotted;
  }
  return Array.from(host.querySelectorAll<HTMLElement>('[data-yn-assist]'));
}

export function queryErrorSources(host: HTMLElement): HTMLElement[] {
  return querySlots(host, 'error');
}

export function queryErrorOutput(host: HTMLElement): HTMLElement | null {
  return host.querySelector<HTMLElement>('[data-yn-error]:not([slot])');
}

export function ensureGeneratedMarker(el: HTMLElement): void {
  el.setAttribute('data-yn-generated', '');
}

export function isGenerated(el: Element): boolean {
  return el.hasAttribute('data-yn-generated');
}
