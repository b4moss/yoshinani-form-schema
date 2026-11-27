import type { JsonSchema } from '../schema/types';
import { normalizeJsonSchema } from '../schema/normalize';
import { bindSchema } from '../schema/form-binding';
import type { UiSchema } from '../ui-schema/types';
import { normalizeUiSchema } from '../ui-schema/normalize';
import { createField } from './create-field';
import { createFieldset } from './create-fieldset';
import '../elements/yn-form';
import '../elements/yn-submit-button';
import type { YnForm } from '../elements/yn-form';

export type CreateFormOptions = {
  initialData?: Record<string, unknown>;
};

export { getBoundSchema, bindSchema } from '../schema/form-binding';

/**
 * Build a yn-form element from JSON Schema + UI Schema without mounting.
 */
export function createForm(
  schema: JsonSchema,
  uiSchema: UiSchema | null | undefined = {},
  options: CreateFormOptions = {},
): YnForm {
  const normalized = normalizeJsonSchema(schema);
  const ui = normalizeUiSchema(normalized, uiSchema);
  const propsByName = new Map(normalized.properties.map((p) => [p.name, p]));

  const form = document.createElement('yn-form') as YnForm;
  if (ui.form.method) form.setAttribute('method', ui.form.method);
  if (ui.form.action) form.setAttribute('action', ui.form.action);
  if (ui.form.enctype) form.setAttribute('enctype', ui.form.enctype);
  bindSchema(form, normalized);

  const fieldsetHosts = new Map<string, { host: HTMLElement; grid: HTMLElement }>();
  for (const fs of ui.fieldsets) {
    const created = createFieldset(fs);
    fieldsetHosts.set(fs.name, created);
    form.append(created.host);
  }

  // Default grid for fields without fieldset.
  let defaultGrid: HTMLElement | null = null;
  const ensureDefaultGrid = (): HTMLElement => {
    if (!defaultGrid) {
      if (ui.fieldsets.length === 0) {
        const created = createFieldset({ name: '_default', label: normalized.title || '入力内容' });
        defaultGrid = created.grid;
        form.append(created.host);
      } else {
        defaultGrid = document.createElement('div');
        defaultGrid.setAttribute('data-yn-fieldset-grid', '');
        form.append(defaultGrid);
      }
    }
    return defaultGrid;
  };

  for (const name of ui.order) {
    const prop = propsByName.get(name);
    const fieldUi = ui.fields[name];
    if (!prop || !fieldUi) {
      continue;
    }
    const node = createField(prop, fieldUi, options.initialData);
    if (fieldUi.fieldset && fieldsetHosts.has(fieldUi.fieldset)) {
      fieldsetHosts.get(fieldUi.fieldset)!.grid.append(node);
    } else {
      ensureDefaultGrid().append(node);
    }
  }

  const submit = document.createElement('yn-submit-button');
  submit.setAttribute('label', ui.submitLabel);
  form.append(submit);

  return form;
}
