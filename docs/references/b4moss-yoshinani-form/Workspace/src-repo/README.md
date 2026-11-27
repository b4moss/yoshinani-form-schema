# @b4moss/yoshinani-form

業務フォームで再利用できるフォーム用 Web Components（Light DOM）の npm パッケージです。

- 詳細仕様: [docs/main.md](./docs/main.md)
- 公開 API: [docs/api.md](./docs/api.md)
- ロードマップ: [docs/roadmap.md](./docs/roadmap.md)
- リリース手順: [docs/release.md](./docs/release.md)

## 要件

- Node.js 20+
- 現行の evergreen ブラウザ

## クイックスタート

```bash
make install
make dev         # 統合デモ
make storybook   # Storybook（ローカルのみ）
make test
make build
```

## 利用例（v0.5.0）

```ts
import "@b4moss/yoshinani-form";
import { renderForm } from "@b4moss/yoshinani-form/schema";
```

```css
@import "@b4moss/yoshinani-form/styles.css";
```

```html
<yn-form method="post" action="/submit">
  <yn-text-field name="name" label="氏名" required minlength="2" maxlength="40">
    <p slot="assist">本名を入力してください</p>
    <span slot="error" data-yn-when="valueMissing">氏名を入力してください</span>
  </yn-text-field>
  <yn-textarea-field name="message" label="メッセージ" maxlength="200">
    <p slot="assist">カウンタとプログレスバーが表示されます</p>
  </yn-textarea-field>
  <yn-submit-button label="送信する"></yn-submit-button>
</yn-form>
```

## 開発コマンド

| Make ターゲット | 内容 |
| --- | --- |
| `make install` | `src/` で npm install |
| `make dev` | Vite デモサーバ（`src/demo`） |
| `make storybook` | Storybook（ローカルのみ） |
| `make typecheck` | `tsc --noEmit` |
| `make test` | Vitest |
| `make build` | ライブラリビルド |
| `make pack` | `npm pack --dry-run` |

npm パッケージの実装・README は [`src/`](./src/) 配下にあります。
