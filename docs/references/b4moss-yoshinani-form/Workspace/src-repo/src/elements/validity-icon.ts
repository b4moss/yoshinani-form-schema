export type ValidityIconState = 'valid' | 'invalid';

const SVG_NS = 'http://www.w3.org/2000/svg';

/**
 * Create a decorative validity SVG. Stroke/fill use currentColor for CSS theming.
 * Replaceable later with a shared SVGLoader without changing call sites.
 */
export function createValidityIcon(state: ValidityIconState): SVGSVGElement {
  const svg = document.createElementNS(SVG_NS, 'svg');
  svg.setAttribute('viewBox', '0 0 16 16');
  svg.setAttribute('width', '16');
  svg.setAttribute('height', '16');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('focusable', 'false');
  svg.setAttribute('data-yn-validity-icon', state);

  if (state === 'valid') {
    const path = document.createElementNS(SVG_NS, 'path');
    path.setAttribute('d', 'M3.5 8.5 6.5 11.5 12.5 4.5');
    path.setAttribute('fill', 'none');
    path.setAttribute('stroke', 'currentColor');
    path.setAttribute('stroke-width', '2');
    path.setAttribute('stroke-linecap', 'round');
    path.setAttribute('stroke-linejoin', 'round');
    svg.append(path);
  } else {
    const lineA = document.createElementNS(SVG_NS, 'path');
    lineA.setAttribute('d', 'M4 4 12 12');
    lineA.setAttribute('fill', 'none');
    lineA.setAttribute('stroke', 'currentColor');
    lineA.setAttribute('stroke-width', '2');
    lineA.setAttribute('stroke-linecap', 'round');
    const lineB = document.createElementNS(SVG_NS, 'path');
    lineB.setAttribute('d', 'M12 4 4 12');
    lineB.setAttribute('fill', 'none');
    lineB.setAttribute('stroke', 'currentColor');
    lineB.setAttribute('stroke-width', '2');
    lineB.setAttribute('stroke-linecap', 'round');
    svg.append(lineA, lineB);
  }

  return svg;
}

/**
 * Replace the contents of a validity host with the icon for `state`.
 */
export function setValidityIcon(host: HTMLElement, state: ValidityIconState): void {
  const current = host.querySelector<SVGSVGElement>('[data-yn-validity-icon]');
  if (current?.getAttribute('data-yn-validity-icon') === state) {
    host.setAttribute('data-yn-validity-state', state);
    return;
  }
  host.replaceChildren(createValidityIcon(state));
  host.setAttribute('data-yn-validity-state', state);
}

/**
 * Clear validity icon contents and state attribute.
 */
export function clearValidityIcon(host: HTMLElement): void {
  host.replaceChildren();
  host.removeAttribute('data-yn-validity-state');
}
