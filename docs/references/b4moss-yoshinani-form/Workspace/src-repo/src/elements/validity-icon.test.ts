import { describe, expect, it } from 'vitest';
import { clearValidityIcon, createValidityIcon, setValidityIcon } from './validity-icon';

describe('validity-icon', () => {
  it('creates decorative SVG with currentColor stroke', () => {
    const svg = createValidityIcon('valid');
    expect(svg.namespaceURI).toBe('http://www.w3.org/2000/svg');
    expect(svg.getAttribute('aria-hidden')).toBe('true');
    expect(svg.getAttribute('focusable')).toBe('false');
    expect(svg.getAttribute('data-yn-validity-icon')).toBe('valid');
    expect(svg.querySelector('path')?.getAttribute('stroke')).toBe('currentColor');
  });

  it('swaps icon state without leaving text glyphs', () => {
    const host = document.createElement('span');
    setValidityIcon(host, 'invalid');
    expect(host.getAttribute('data-yn-validity-state')).toBe('invalid');
    expect(host.querySelector('[data-yn-validity-icon="invalid"]')).not.toBeNull();
    expect(host.textContent?.trim()).toBe('');

    setValidityIcon(host, 'valid');
    expect(host.getAttribute('data-yn-validity-state')).toBe('valid');
    expect(host.querySelector('[data-yn-validity-icon="valid"]')).not.toBeNull();
    expect(host.querySelector('[data-yn-validity-icon="invalid"]')).toBeNull();

    clearValidityIcon(host);
    expect(host.hasAttribute('data-yn-validity-state')).toBe(false);
    expect(host.querySelector('svg')).toBeNull();
  });
});
