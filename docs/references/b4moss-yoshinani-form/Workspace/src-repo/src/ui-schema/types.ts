export type UiWidget =
  | 'text'
  | 'textarea'
  | 'email'
  | 'uri'
  | 'checkbox'
  | 'radio'
  | 'terms-checkbox';

export type UiFieldConfig = {
  widget?: UiWidget;
  label?: string;
  assist?: string | string[];
  fieldset?: string;
  full?: boolean;
  disabled?: boolean;
  /** Default true. Set false to disable text counter. */
  counter?: boolean;
  /** Default true. Set false to disable textarea progress. */
  progress?: boolean;
};

export type UiFieldsetConfig = {
  name: string;
  label: string;
  description?: string;
  disabled?: boolean;
};

export type UiSchema = {
  order?: string[];
  fields?: Record<string, UiFieldConfig>;
  fieldsets?: UiFieldsetConfig[];
  submit?: { label?: string };
  form?: {
    method?: string;
    action?: string;
    enctype?: string;
  };
};

export type NormalizedUiField = {
  name: string;
  widget: UiWidget;
  label?: string;
  assists: string[];
  fieldset?: string;
  full: boolean;
  disabled: boolean;
  counter: boolean;
  progress: boolean;
};

export type NormalizedUiSchema = {
  order: string[];
  fields: Record<string, NormalizedUiField>;
  fieldsets: UiFieldsetConfig[];
  submitLabel: string;
  form: {
    method?: string;
    action?: string;
    enctype?: string;
  };
};
