import '../elements/yn-fieldset';

export type CreateFieldsetOptions = {
  name: string;
  label: string;
  description?: string;
  disabled?: boolean;
};

/**
 * Create yn-fieldset with a grid container for fields.
 */
export function createFieldset(options: CreateFieldsetOptions): {
  host: HTMLElement;
  grid: HTMLElement;
} {
  const host = document.createElement('yn-fieldset');
  host.setAttribute('label', options.label);
  host.setAttribute('data-yn-fieldset-name', options.name);
  if (options.disabled) {
    host.setAttribute('disabled', '');
  }

  const grid = document.createElement('div');
  grid.setAttribute('data-yn-fieldset-grid', '');

  if (options.description) {
    const assist = document.createElement('p');
    assist.setAttribute('data-yn-assist', '');
    assist.textContent = options.description;
    host.append(assist);
  }

  host.append(grid);
  return { host, grid };
}
