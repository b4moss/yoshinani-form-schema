# yoshinani-form

Monorepo for Yoshinani form building blocks:

- `@b4moss/yoshinani-form-schema` — JSON Schema extensions (`x-ys-*`)
- `@b4moss/yoshinani-form-ui` — Light DOM Web Components UI kit（仕様: [`docs/ui.md`](./docs/ui.md)、実装は後続）

## Layout

| Path | Role |
| --- | --- |
| [`docs/`](./docs/) | Design docs, vocabulary, UI package spec |
| [`packages/yoshinani-form-schema/`](./packages/yoshinani-form-schema/) | Publishable schema package |
| `packages/yoshinani-form-ui/` | UI package（planned） |

## Development

```bash
make install
make test
make build
make pack-check
```

Schema package: [`packages/yoshinani-form-schema/README.md`](./packages/yoshinani-form-schema/README.md)

Design decisions: [`docs/decisions.md`](./docs/decisions.md) · UI spec: [`docs/ui.md`](./docs/ui.md)

## License

MIT © Bicycle for Mind LLC.
