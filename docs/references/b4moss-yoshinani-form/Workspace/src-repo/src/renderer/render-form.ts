import type { JsonSchema } from '../schema/types';
import type { UiSchema } from '../ui-schema/types';
import type { YnForm } from '../elements/yn-form';
import { createForm, type CreateFormOptions } from './create-form';

/**
 * Create and mount a yn-form into target.
 */
export function renderForm(
  schema: JsonSchema,
  uiSchema: UiSchema | null | undefined,
  target: ParentNode,
  options: CreateFormOptions = {},
): YnForm {
  const form = createForm(schema, uiSchema, options);
  target.replaceChildren(form);
  return form;
}
