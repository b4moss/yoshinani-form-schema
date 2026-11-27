import { beforeEach, describe, expect, it } from 'vitest';
import { defineElement } from './define-element';

describe('defineElement', () => {
  const tag = 'yn-test-define-once';

  beforeEach(() => {
    // tag may already be defined across tests; that is the point of safety.
  });

  it('defines a custom element', () => {
    class TestEl extends HTMLElement {}
    defineElement(tag, TestEl);
    expect(customElements.get(tag)).toBeTruthy();
  });

  it('does not throw on duplicate registration', () => {
    class TestEl2 extends HTMLElement {}
    expect(() => defineElement(tag, TestEl2)).not.toThrow();
  });

  it('keeps the first constructor on duplicate registration', () => {
    class TestEl3 extends HTMLElement {}
    const first = customElements.get(tag);
    defineElement(tag, TestEl3);
    expect(customElements.get(tag)).toBe(first);
  });
});
