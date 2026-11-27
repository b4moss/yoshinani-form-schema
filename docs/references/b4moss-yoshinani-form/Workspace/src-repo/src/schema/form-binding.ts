import type { YnForm } from '../elements/yn-form';
import type { NormalizedSchema } from './types';

const SCHEMA_KEY = '__ynNormalizedSchema';

export function getBoundSchema(form: YnForm): NormalizedSchema | null {
  return ((form as unknown as Record<PropertyKey, unknown>)[SCHEMA_KEY] as
    | NormalizedSchema
    | null
    | undefined) ?? null;
}

export function bindSchema(form: YnForm, schema: NormalizedSchema): void {
  (form as unknown as Record<PropertyKey, unknown>)[SCHEMA_KEY] = schema;
}
