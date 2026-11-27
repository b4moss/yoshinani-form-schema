import { YnSchemaError } from '../schema/errors';
import type { NormalizedSchema } from '../schema/types';
import type {
  NormalizedUiField,
  NormalizedUiSchema,
  UiSchema,
  UiWidget,
} from './types';

const WIDGETS = new Set<UiWidget>([
  'text',
  'textarea',
  'email',
  'uri',
  'checkbox',
  'radio',
  'terms-checkbox',
]);

function defaultWidget(prop: NormalizedSchema['properties'][number]): UiWidget {
  if (prop.type === 'boolean') {
    return 'checkbox';
  }
  if (prop.enumValues && prop.enumValues.length > 0) {
    return 'radio';
  }
  if (prop.format === 'email') {
    return 'email';
  }
  if (prop.format === 'uri') {
    return 'uri';
  }
  return 'text';
}

function assistsOf(value: string | string[] | undefined): string[] {
  if (!value) {
    return [];
  }
  if (Array.isArray(value)) {
    return value.map((v) => String(v).trim()).filter(Boolean);
  }
  const trimmed = value.trim();
  return trimmed ? [trimmed] : [];
}

/**
 * Normalize UI Schema against a normalized JSON Schema.
 */
export function normalizeUiSchema(
  schema: NormalizedSchema,
  uiSchema: UiSchema | null | undefined = {},
): NormalizedUiSchema {
  const ui = uiSchema ?? {};
  const propNames = schema.properties.map((p) => p.name);
  const propSet = new Set(propNames);

  const order =
    ui.order && ui.order.length > 0
      ? ui.order
      : propNames;

  for (const name of order) {
    if (!propSet.has(name)) {
      throw new YnSchemaError(
        'UNKNOWN_FIELD',
        `UI Schema order references unknown field "${name}"`,
      );
    }
  }

  const fields: Record<string, NormalizedUiField> = {};
  for (const prop of schema.properties) {
    const conf = ui.fields?.[prop.name] ?? {};
    const widget = conf.widget ?? defaultWidget(prop);
    if (!WIDGETS.has(widget)) {
      throw new YnSchemaError(
        'UNSUPPORTED_WIDGET',
        `Unsupported widget "${String(conf.widget)}" for field "${prop.name}"`,
      );
    }
    if (conf.fieldset && !(ui.fieldsets ?? []).some((fs) => fs.name === conf.fieldset)) {
      throw new YnSchemaError(
        'UNKNOWN_FIELDSET',
        `Field "${prop.name}" references unknown fieldset "${conf.fieldset}"`,
      );
    }
    const fromConf = assistsOf(conf.assist);
    const field: NormalizedUiField = {
      name: prop.name,
      widget,
      assists:
        fromConf.length > 0
          ? fromConf
          : prop.description
            ? [prop.description]
            : [],
      full: Boolean(conf.full),
      disabled: Boolean(conf.disabled),
      counter: conf.counter !== false,
      progress: conf.progress !== false,
    };
    if (conf.label !== undefined) {
      field.label = conf.label;
    }
    if (conf.fieldset !== undefined) {
      field.fieldset = conf.fieldset;
    }
    fields[prop.name] = field;
  }

  // Include properties missing from order at the end.
  const ordered = [...order];
  for (const name of propNames) {
    if (!ordered.includes(name)) {
      ordered.push(name);
    }
  }

  const form: NormalizedUiSchema['form'] = {};
  if (ui.form?.method !== undefined) {
    form.method = ui.form.method;
  }
  if (ui.form?.action !== undefined) {
    form.action = ui.form.action;
  }
  if (ui.form?.enctype !== undefined) {
    form.enctype = ui.form.enctype;
  }

  return {
    order: ordered,
    fields,
    fieldsets: ui.fieldsets ?? [],
    submitLabel: ui.submit?.label?.trim() || '送信する',
    form,
  };
}
