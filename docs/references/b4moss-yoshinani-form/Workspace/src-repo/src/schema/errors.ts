export class YnSchemaError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = 'YnSchemaError';
    this.code = code;
  }
}
