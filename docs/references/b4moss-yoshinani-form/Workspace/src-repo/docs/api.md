# @b4moss/yoshinani-form API

設計の正は [main.md](./main.md)、利用手順の概要はルート / `src` の README を参照する。

- **現行公開 API**: v0.5.0
- **前バージョン**: [v0.1.0 互換メモ](#v010-からの移行) / [v0.3.0 API](#v030-api)

v0.5.0 は見た目・トークン調整のみであり、JS / markup / validation 契約は v0.4.0 から不変である。

## 対応ブラウザ

Custom Elements v1、Constraint Validation API、CSS `@layer` / Custom Properties をサポートする現行の evergreen ブラウザ（Chrome / Firefox / Safari / Edge の直近メジャー）。Internet Explorer は対象外。

## 共通契約

### Light DOM と emulated slot

- Shadow DOM は使用しない。
- `slot="..."` は本物の Shadow DOM slot ではなく、Light DOM 上の名前付き領域規約である。
- 名前付き領域の子要素は、要素種を問わず受け入れる。
- ネイティブコントロールはハイブリッドとする。
  - 子として記述されていればそれを使う。
  - 無ければホスト属性から最小限のコントロールを生成して Light DOM に挿入する。
- `id` / `for` / `aria-describedby` の結線はコンポーネントが行う。
- 生成ノードには `data-yn-generated` を付与する。

### 名前付き領域

| `slot` | 役割 | 複数 |
| --- | --- | --- |
| `label` | ラベル本文。ホストの `label` 属性の代わりに使える | 原則1 |
| `assist` | 補助文。`aria-describedby` に含める | 可 |
| `error` | ValidityState 別のエラー文言（メッセージソース） | 可 |
| `control` | 著者が用意するネイティブコントロール | 原則1 |
| `content` | 規約本文など（`yn-terms-panel`） | 原則1 |
| `summary` | フォーム上部のエラー一覧ホスト（`yn-form`） | 原則1 |

エラーの**表示先**はコンポーネントが用意する `[data-yn-error]` である。`slot="error"` は文言ソースであり、CSS では非表示とする。

### プロキシ属性（最小）

ホストからコントロール / form へ同期する属性:

`name`, `type`, `required`, `disabled`, `value`, `checked`, `label`, `autocomplete`, `inputmode`, `minlength`, `maxlength`, `pattern`, `placeholder`, `min`, `max`, `step`, `rows`, `cols`, `method`, `action`, `enctype`

著者コントロールに既にある属性は上書きしない（生成コントロールは同期する）。

### エラーメッセージ

優先順位:

1. 現在の ValidityState に一致する `slot="error"` かつ `data-yn-when="<key>"`
2. `data-yn-when` を持たない `slot="error"`（汎用）
3. コントロール / ホストの `data-yn-error-message`
4. ネイティブの `validationMessage`
5. フォールバック文言 `入力内容を確認してください。`

`data-yn-when` キー（複数 true のときはこの順の先頭一致）:

`valueMissing`, `typeMismatch`, `patternMismatch`, `tooShort`, `tooLong`, `rangeUnderflow`, `rangeOverflow`, `stepMismatch`, `badInput`, `customError`

### 薄い読み取り互換（v0.1.0）

- ネストしたネイティブ `input` / `textarea` / `button` / `form` / `fieldset` は受理する。
- `[data-yn-assist]` と `[data-yn-error-summary]` は受理する。
- 空の `[data-yn-error]` を著者が書く必要はない（非推奨）。コンポーネントが用意する。

### CSS の起点

セレクタは `yn-*` 要素、`[slot="..."]`、または `data-yn-*` 属性から始める。

### カスタム要素の登録

- 各 entry の import 副作用で `customElements.define` する。
- 二重登録は無視する。
- パッケージは `sideEffects` を宣言する。

---

## 要素 API

### `<yn-text-field>` / `<yn-textarea-field>`

```html
<yn-text-field name="name" label="氏名" required minlength="2">
  <p slot="assist">本名を入力してください</p>
  <span slot="error" data-yn-when="valueMissing">氏名は必須です</span>
  <span slot="error" data-yn-when="tooShort">2文字以上で入力してください</span>
</yn-text-field>
```

ハイブリッド:

```html
<yn-text-field label="氏名">
  <input slot="control" name="name" required autocomplete="name">
</yn-text-field>
```

| メソッド | 説明 |
| --- | --- |
| `validate(): boolean` | Constraint Validation で検証し、エラー表示を更新する |
| `setError(message: string \| null): void` | エラー表示を明示的に設定 / 解除する |

### `<yn-smart-checkbox>` / `<yn-smart-radio>`

```html
<yn-smart-checkbox name="news" value="1" label="お知らせを受け取る"></yn-smart-checkbox>
<yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>
```

### `<yn-terms-checkbox>`

規約同意向け。生成時は `required` を既定付与する。

```html
<yn-terms-checkbox name="agreement" label="利用規約に同意する">
  <span slot="error" data-yn-when="valueMissing">同意が必要です</span>
</yn-terms-checkbox>
```

### `<yn-terms-panel>`

```html
<yn-terms-panel aria-label="利用規約">
  <div slot="content">...</div>
</yn-terms-panel>
```

### `<yn-submit-button>`

```html
<yn-submit-button label="送信する"></yn-submit-button>
```

有効な submit 開始時に `disabled` / `aria-busy` / スピナー。無効 submit ではロックしない。`pageshow` で復帰。

### `<yn-form>`

```html
<yn-form method="post" action="/submit">
  <yn-text-field name="name" label="氏名" required></yn-text-field>
  <yn-submit-button label="送信する"></yn-submit-button>
</yn-form>
```

- ネスト `form` が無ければ生成する。
- 無効時は `preventDefault` + `stopPropagation`、個別エラー更新、先頭エラーへ focus。
- クライアント検証の上部エラー一覧は自動表示しない（v0.4.0）。
- `slot="summary"` / `[data-yn-error-summary]`、`renderErrorSummary()` / `clearErrorSummary()` は残し、サーバーエラーやフラッシュ用途で明示利用できる。

### `<yn-fieldset>`

```html
<yn-fieldset label="基本情報">
  <div data-yn-fieldset-grid>...</div>
</yn-fieldset>
```

薄いラッパー。独自の高度レイアウトは対象外。

---

## JavaScript / CSS の導入

```ts
import "@b4moss/yoshinani-form";
```

```ts
import "@b4moss/yoshinani-form/elements/yn-text-field";
```

```css
@import "@b4moss/yoshinani-form/styles.css";
```

CSS は JS から自動 import しない。`@layer` は `yn.tokens` / `yn.base` / `yn.components`。変数は `--yn-*`。

### 主な CSS トークン（v0.5.0）

| トークン | 既定値 | 用途 |
| --- | --- | --- |
| `--yn-radius` | `4px` | 入力欄、choice、submit、progress などの標準角丸 |
| `--yn-radius-small` | `2px` | 必須 / 任意チップなど小さい要素 |
| `--yn-progress-height` | `8px` | textarea プログレスバーの高さ |
| `--yn-progress-gap` | `8px` | プログレスバー上下の間隔目安 |
| `--yn-choice-padding-block` | `var(--yn-space-2)` | radio / checkbox ラベルの上下 padding |
| `--yn-choice-padding-inline` | `var(--yn-space-2)` | radio / checkbox ラベルの左右 padding |
| `--yn-choice-gap` | `5px` | マークとラベルの間隔 |
| `--yn-counter-min-width` | `7ch` | カウンタ領域の最小幅 |
| `--yn-validity-size` | `1rem` | validity アイコンの表示サイズ |

## Storybook

ローカルのみ:

```bash
make storybook
```

CI 公開・Visual Regression は対象外。統合デモは `make dev`（`src/demo`）で確認する。

## v0.1.0 からの移行

v0.2.0 は公開 API の破壊的変更を含む。推奨は宣言的属性 + `slot`。

| v0.1.0 | v0.2.0 |
| --- | --- |
| 手書き `label` + `input` + `[data-yn-error]` | `label` / `name` 属性 + 自動生成。エラー表示先は自動 |
| `[data-yn-assist]` | `slot="assist"`（旧属性も受理） |
| `data-yn-error-message` のみ | `slot="error" data-yn-when="..."` を推奨 |
| `<yn-form><form>...</form></yn-form>` | `<yn-form method action>` で form 生成可（ネスト form も可） |
| `<yn-submit-button><button>` | `<yn-submit-button label="...">` |

---

# v0.3.0 API

## Schema フォーム生成

```ts
import { renderForm, createForm } from "@b4moss/yoshinani-form/schema";

const form = renderForm(jsonSchema, uiSchema, document.querySelector("#app")!, {
  initialData: { name: "太郎" },
});
```

### JSON Schema（MVP）

- root `type: "object"`
- `properties` / `required: string[]`
- property `type`: `string` | `boolean`
- `enum`（radio）
- `title` / `description` / `default`
- `minLength` / `maxLength` / `pattern`
- `format`: `email` | `uri`
- 未対応 keyword（`$ref` / `oneOf` / nested object 等）は `YnSchemaError`

### UI Schema（MVP）

```ts
type UiSchema = {
  order?: string[];
  fields?: Record<string, {
    widget?: "text" | "textarea" | "email" | "uri" | "checkbox" | "radio" | "terms-checkbox";
    label?: string;
    assist?: string | string[];
    fieldset?: string;
    full?: boolean;
    disabled?: boolean;
    counter?: boolean;
    progress?: boolean;
  }>;
  fieldsets?: Array<{
    name: string;
    label: string;
    description?: string;
    disabled?: boolean;
  }>;
  submit?: { label?: string };
  form?: { method?: string; action?: string; enctype?: string };
};
```

### `yn-submit` イベント

検証成功時、`<yn-form>` が `yn-submit` を発火する。

```ts
form.addEventListener("yn-submit", (event) => {
  event.preventDefault();
  event.detail.respondWith(fetch("/api", { method: "POST", body: event.detail.formData }));
});
```

| 呼び出し | 挙動 |
| --- | --- |
| キャンセルなし | native submit 継続。最終的に prevent されていなければボタン lock |
| `preventDefault()` + `respondWith(p)` | native 停止。即 lock → Promise settle で unlock |
| `preventDefault()` のみ | native 停止。ロックしない |

`detail`: `form`, `formData`, `submitter`, `respondWith`

---

# v0.4.0 API

## 必須 / 任意チップ

CSS のみで表示する。HTML / JS でチップ DOM を書かない。

- 対象: `yn-text-field` / `yn-textarea-field` / `yn-smart-checkbox` / `yn-smart-radio` / `yn-terms-checkbox`
- 判定: `:has(input:required)` / `:has(textarea:required)` など
- disabled の項目はチップを出さない
- radio の選択肢ホストでは個別チップを出さない

## radio グループ

```html
<div data-yn-radio-group>
  <div data-yn-radio-legend>連絡方法</div>
  <div data-yn-radio-options>
    <yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>
    <yn-smart-radio name="contact" value="phone" label="電話"></yn-smart-radio>
  </div>
</div>
```

- グループの必須 / 任意チップは `[data-yn-radio-legend]` に表示する。
- 判定は `[data-yn-radio-group]:has(input:required)`。
- schema 生成もこの構造を出力する。

## アシスト位置

表示順（CSS `order`）:

1. label
2. control
3. assist
4. error output（`[data-yn-error]`）

## 選択 UI

- `yn-smart-checkbox` / `yn-smart-radio` / `yn-terms-checkbox` はインライン（横幅成り行き）。
- label に薄い罫線、hover 背景、selected（active）背景を付ける。
- `[data-yn-radio-options]` は折り返し可能な flex レイアウト。

## エラー一覧 API（手動）

```ts
const errors = form.validateAll();
form.renderErrorSummary(errors); // 明示呼び出し時のみ表示
form.clearErrorSummary();
```

submit 時の自動呼び出しは行わない。

## テキストカウンタ

`yn-text-field` / `yn-textarea-field` は、`maxlength` がある場合にカウンタを自動生成する。

```html
<yn-text-field
  name="title"
  label="タイトル"
  minlength="3"
  maxlength="100"
></yn-text-field>
```

- 表示形式: `現在文字数/maxLength`
- UTF-16 コード単位（JavaScript の `value.length`）で数える。
- `maxlength` 未指定時は非表示。
- `no-counter` 属性で無効化できる。
- `minlength` 未達の赤字表示は、最初の blur または submit 後に開始する。

## textarea プログレスバー

```html
<yn-textarea-field
  name="body"
  label="本文"
  maxlength="500"
></yn-textarea-field>
```

- `maxlength` がある textarea に自動表示する。
- control 下・assist 上に表示する。
- `no-progress` 属性で無効化できる。
- `role="progressbar"` と `aria-valuemin` / `aria-valuenow` / `aria-valuemax` を付与する。

## UI Schema（フィードバック）

```ts
type UiFieldConfig = {
  // 既存項目...
  counter?: boolean;  // default: true
  progress?: boolean; // default: true
};
```

`false` の場合、renderer はそれぞれ `no-counter` / `no-progress` を生成要素へ付与する。JSON Schema には表示設定を置かない。

## validity アイコン

- 1 行・複数行テキストフィールドのフィードバック行に、装飾用のインライン SVG（valid / invalid）を表示する。
- 色は `currentColor`、サイズは `--yn-validity-size` で制御する。
- 初期状態は非表示（テキストフィールドではアイコン幅を確保する）。
- blur または submit 後に表示し、以後は入力中も更新する。
- カウンタが非表示でも validity は表示する。
- disabled の場合は表示しない。

## fieldset 集約 validity

`yn-fieldset` は配下の有効なコントロールを集約し、legend 右に同じ SVG validity を表示する。

- fieldset 内の項目間を移動している間は表示を開始しない。
- フォーカスが fieldset 外へ移動した時点で表示する。
- submit 時は未操作でも表示する。
- 一度表示した後は `input` / `change` で更新する。
- disabled fieldset では表示しない。

schema の radio は次のセマンティックな構造を生成する。

```html
<yn-fieldset data-yn-radio-group label="連絡方法">
  <fieldset>
    <legend data-yn-radio-legend>連絡方法</legend>
    <div data-yn-radio-options>
      <yn-smart-radio ...></yn-smart-radio>
    </div>
  </fieldset>
</yn-fieldset>
```
