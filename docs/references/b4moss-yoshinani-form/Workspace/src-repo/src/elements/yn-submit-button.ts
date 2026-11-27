import { defineElement } from './define-element';
import { getAssociatedForm } from './dom';
import { ensureGeneratedMarker, isGenerated } from './slot-utils';

/**
 * Submit button that locks once a valid native submit proceeds,
 * or when yn-form locks via respondWith().
 */
export class YnSubmitButton extends HTMLElement {
  #locked = false;
  #boundForm: HTMLFormElement | null = null;

  #onSubmit = (event: Event): void => {
    const form = this.form;
    if (!form || event.target !== form) {
      return;
    }
    // Defer so later listeners (and yn-form async path) can preventDefault first.
    queueMicrotask(() => {
      if (event.defaultPrevented || this.#locked) {
        return;
      }
      this.lock();
    });
  };

  #onPageShow = (): void => {
    this.unlock();
  };

  static get observedAttributes(): string[] {
    return ['label', 'disabled'];
  }

  connectedCallback(): void {
    this.#ensureButton();
    this.#bindForm();
    window.addEventListener('pageshow', this.#onPageShow);
  }

  disconnectedCallback(): void {
    this.#unbindForm();
    window.removeEventListener('pageshow', this.#onPageShow);
  }

  attributeChangedCallback(): void {
    if (!this.isConnected) {
      return;
    }
    this.#ensureButton();
  }

  get form(): HTMLFormElement | null {
    const button = this.button;
    if (button) {
      return getAssociatedForm(button);
    }
    return this.closest('form');
  }

  get button(): HTMLButtonElement | null {
    return this.querySelector('button');
  }

  get locked(): boolean {
    return this.#locked;
  }

  #ensureButton(): HTMLButtonElement {
    let button = this.button;
    if (!button) {
      button = document.createElement('button');
      button.type = 'submit';
      ensureGeneratedMarker(button);
      this.prepend(button);
    }
    if (isGenerated(button) || !button.textContent?.trim()) {
      const label = this.getAttribute('label');
      if (label) {
        button.textContent = label;
      } else if (isGenerated(button) && !button.textContent?.trim()) {
        button.textContent = '送信する';
      }
    }
    if (this.hasAttribute('disabled')) {
      button.disabled = true;
    }
    return button;
  }

  #bindForm(): void {
    const form = this.form;
    if (this.#boundForm && this.#boundForm !== form) {
      this.#boundForm.removeEventListener('submit', this.#onSubmit);
    }
    form?.addEventListener('submit', this.#onSubmit);
    this.#boundForm = form;
  }

  #unbindForm(): void {
    this.#boundForm?.removeEventListener('submit', this.#onSubmit);
    this.#boundForm = null;
  }

  lock(): void {
    const button = this.#ensureButton();
    this.#locked = true;
    this.setAttribute('data-yn-submitting', '');
    button.disabled = true;
    button.setAttribute('aria-busy', 'true');
    this.#ensureBusyUi();
  }

  unlock(): void {
    const button = this.button;
    this.#locked = false;
    this.removeAttribute('data-yn-submitting');
    if (button) {
      button.disabled = this.hasAttribute('disabled');
      button.removeAttribute('aria-busy');
    }
    const spinner = this.querySelector<HTMLElement>('[data-yn-spinner]');
    const busyLabel = this.querySelector<HTMLElement>('[data-yn-busy-label]');
    if (spinner) {
      spinner.hidden = true;
    }
    if (busyLabel) {
      busyLabel.hidden = true;
    }
  }

  #ensureBusyUi(): void {
    let spinner = this.querySelector<HTMLElement>('[data-yn-spinner]');
    if (!spinner) {
      spinner = document.createElement('span');
      spinner.setAttribute('data-yn-spinner', '');
      ensureGeneratedMarker(spinner);
      spinner.setAttribute('aria-hidden', 'true');
      this.append(spinner);
    }
    spinner.hidden = false;

    let busyLabel = this.querySelector<HTMLElement>('[data-yn-busy-label]');
    if (!busyLabel) {
      busyLabel = document.createElement('span');
      busyLabel.setAttribute('data-yn-busy-label', '');
      ensureGeneratedMarker(busyLabel);
      busyLabel.textContent = '送信中…';
      this.append(busyLabel);
    }
    busyLabel.hidden = false;
  }
}

defineElement('yn-submit-button', YnSubmitButton);

declare global {
  interface HTMLElementTagNameMap {
    'yn-submit-button': YnSubmitButton;
  }
}
