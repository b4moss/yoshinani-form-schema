# @b4moss/yoshinani-form

## 目的

`@b4moss/yoshinani-form` は、業務フォームで再利用できるフォーム用 Web Components を提供する npm パッケージである。

名称の「yoshinani」は、日本語の「よしなにやっておいて」に由来する。利用者が標準的な HTML を記述するだけで、フォームに必要な構造、検証、エラー表示、送信時の挙動を適切に補助することを目指す。

本プロジェクトは `cahootz-restaurants-form` のフォーム UI、検証、送信時の挙動を汎用化する。既存実装を設計上の参考とし、汎用化できるソースコードは流用してよい。ただし、業務固有の項目名、条件分岐、Twig およびバックエンド処理には依存しない。

プロダクトとしては、将来 JSON Schema と別ファイルの UI Schema からフォーム全体を生成する仕組みまで実装する。npm 初回公開時点では、フォーム UI 部品と検証支援に限定する。

## スコープ

### npm 初回公開の対象

- フォーム用 Web Components
- HTML 標準バリデーションと連携する独自エラー表示
- コンポーネントの振る舞いを補助する TypeScript
- 選択して導入できるコンポーネント用 CSS（`--yn-*` の 1 テーマ）
- npm パッケージとしてのビルドおよび配布（ESM）
- Vitest による単体テストと結合テスト
- 動作確認用の最小デモ（`src/demo`）
- Storybook（ローカル利用のみ）

### プロダクトとして将来実装する対象

- JSON Schema（準拠）＋ 別ファイルの UI Schema からのフォーム生成
- スキーマ生成と同時期の `<yn-fieldset>` 本格機能（legend / Grid レイアウト）
- スキーマ導入時の JSON Schema に基づく検証
- `yn-form` の非同期送信支援（拡張イベントと Promise 完了までのボタンロック）
- 将来の light / dark テーマ対応
- 将来の `setCustomValidity` を包む拡張フック

### 当面の対象外

- 特定業務向けのフォーム項目および条件分岐
- バックエンド、データ保存、通知、デプロイ処理、API 通信・状態管理の内包
- Twig など特定のサーバーサイドテンプレートへの依存
- React、Vue などのフレームワーク専用ラッパー
- テーマビルダー、ブランド別 CSS の同梱
- エラーメッセージの多言語化（文言は著者の `slot="error"` / 属性任せ）
- Storybook の CI / 静的公開 / Visual Regression
- Shadow DOM および form-associated custom elements への移行
- CDN 配布および UMD ビルド
- テストカバレッジ閾値、E2E、ブラウザ実機テストの必須化
- アクセシビリティの詳細基準（WCAG 等）。現状の最低限（label / `aria-invalid` / `aria-describedby` / focus）を維持する

## バージョニングと公開

- Semantic Versioning（SemVer）を採用する。
- npm パッケージ名は `@b4moss/yoshinani-form` とする。
- npm では public package として公開する予定とする。
- プロダクトオーナーが正式な「リリース」と判断するまでは、`0.1.0`、`0.2.0` のように `v0.n.0` の minor version をインクリメントする。
- `0.x` の期間が長く続くことは許容する。
- 正式な v1.0.0 の完成条件は、現時点では固定しない。状況に応じてプロダクトオーナーが判断する。
- `0.x` の期間も、要素名、属性名、イベント名、CSS Custom Properties などの公開 API 変更は明示的に管理する。

## 技術仕様

| 項目 | 採用技術・方針 |
| --- | --- |
| 言語 | TypeScript（必須） |
| UI | Web Components |
| DOM | Light DOM |
| ビルド | Vite Library Mode |
| パッケージ管理・公開 | npm |
| テスト | Vitest（DOM 環境を使用） |
| CSS | 外部 CSS、CSS Custom Properties、`@import`、`@layer` |
| レイアウト | CSS Grid を基本とし、単純な並びでは Flexbox を許容 |

### Web Components の設計原則

- カスタム要素名は `yn-{name}` 形式とする。
- HTML 要素は `<yn-{name}></yn-{name}>` 形式で利用する。
- Shadow DOM は使用せず、Light DOM で実装する。
- Web Component の JavaScript 側には CSS を持たせない。
- `name`、`required`、`autocomplete`、`inputmode` など、HTML 標準の属性と FormData の挙動を維持する。
- アクセシビリティの詳細方針は別途協議する。

#### v0.1.0 の設計（現行実装）

- 利用者がネイティブの `label` / `input` / `textarea` / `button` / `form` / `fieldset` をカスタム要素の子として記述する。
- カスタム要素はそれらを置き換えず、検証 UX・送信時ロックなどを progressive enhancement する。
- JavaScript が無効でも、可能な範囲で通常の HTML フォームとして機能する。

```html
<yn-text-field>
  <label for="name">氏名</label>
  <input id="name" name="name" required>
  <span data-yn-error></span>
</yn-text-field>
```

#### v0.2.0 の設計（公開 API 刷新）

v0.2.0 では、カスタム要素の内部構造をより隠蔽し、属性（プロパティ）と名前付き領域（emulated slot）で宣言する公開 API に刷新する。

- Shadow DOM は引き続き使用しない。本物の `<slot>` ではなく、Light DOM 上の `slot="..."` 属性規約で名前付き領域を表現する。
- バインディングに関する情報は、ホスト属性と名前付き子要素で表現する。
- 名前付き領域（`slot="assist"` / `slot="error"` など）の子は、要素種を問わず受け入れる。
- ネイティブコントロールは **ハイブリッド** とする。
  - 著者が子として記述していれば、それを使う。
  - 無ければ、ホスト属性から最小限のネイティブコントロールを生成して Light DOM に挿入する。
- `id` / `for` / `aria-describedby` など、label・assist・error の関連付けはコンポーネントが結線する。
- 標準入力属性の完全な再実装は避け、プロキシする属性は最小限に抑える。
- この変更は公開 API の破壊的変更として扱い、`docs/api.md` に v0.1.0 との差分を明示する。

```html
<yn-text-field name="name" label="氏名" required>
  <p slot="assist">本名を入力してください</p>
  <p slot="assist">ミドルネームは任意です</p>
  <span slot="error" data-yn-when="valueMissing">氏名は必須です</span>
  <span slot="error" data-yn-when="tooShort">2文字以上で入力してください</span>
</yn-text-field>
```

### バリデーションとエラー表示

- ネイティブコントロールと Constraint Validation API を基礎とする。
- `<yn-form>` はフォーム送信時に全項目を検証し、独自の個別エラーとエラー一覧を表示する。
- エラーがある場合は送信を中止する。
- エラーがない場合のみ、通常のフォーム送信を継続する。

#### v0.1.0

- エラー文言は主に `data-yn-error-message` とネイティブの `validationMessage` で扱う。
- 表示先は `[data-yn-error]` / `[data-yn-assist]` / `[data-yn-error-summary]`。

#### v0.2.0

- **assist**（著者が書く静的文）は `slot="assist"` の子要素で複数指定できる。
- **error**（検証で動的に出す文）は `slot="error"` の子要素とし、`data-yn-when="<ValidityState>"` でルール別に出し分ける。
- 該当する `data-yn-when` がない場合は、ネイティブの `validationMessage` にフォールバックする。
- `data-yn-error-message` は単一文言の短縮形として残す。
- エラー表示コンテナ自体はコンポーネントが用意し、利用者が空の表示用要素を毎回書かなくてもよい。

### CSS の提供方針

- CSS ソースは `src/styles/**/*` に配置する。
- JavaScript から CSS を自動的に import しない。
- 利用者は次の導入方法を選択できるようにする。
  - 内蔵 CSS を一括で使用する。
  - 必要なコンポーネントの CSS だけを使用する。
  - 内蔵 CSS を使用せず、すべて自前で用意する。
- CSS Custom Properties は `--yn-*` で名前空間化する。
- Light DOM 上のスタイル競合を防ぐため、一般的なクラス名だけを起点にせず、`yn-*` 要素または `data-yn-*` 属性をセレクタの起点にする。
- `@layer` は、少なくとも tokens、base、components の責務に分割する。

想定する読み込み方法:

```css
@import "@b4moss/yoshinani-form/styles.css";
```

個別に読み込む場合:

```css
@import "@b4moss/yoshinani-form/styles/yn-form.css";
@import "@b4moss/yoshinani-form/styles/yn-text-field.css";
```

## ディレクトリ構成

`src/` を npm パッケージルート兼開発ディレクトリとする。

```text
{project_root}/
├── docs/
│   ├── main.md
│   ├── api.md
│   └── release.md
├── src/
│   ├── package.json
│   ├── package-lock.json
│   ├── README.md
│   ├── vite.config.ts
│   ├── vitest.config.ts
│   ├── tsconfig.json
│   ├── tsconfig.build.json
│   ├── index.ts
│   ├── elements/
│   │   ├── yn-form.ts
│   │   ├── yn-form.test.ts
│   │   ├── yn-text-field.ts
│   │   ├── yn-text-field.test.ts
│   │   └── ...
│   ├── validation/
│   │   ├── validate-field.ts
│   │   ├── validate-field.test.ts
│   │   └── error-message.ts
│   ├── styles/
│   │   ├── index.css
│   │   ├── tokens.css
│   │   ├── base.css
│   │   ├── yn-form.css
│   │   └── ...
│   ├── tests/
│   │   └── integration.test.ts
│   ├── demo/
│   │   ├── index.html
│   │   └── main.ts
│   ├── dist/
│   └── coverage/
├── Makefile
└── README.md
```

- アプリケーション開発に必要なファイルは、原則として `src/` 配下に配置する。
- `package-lock.json` は `src/` 配下で Git 管理する。
- `dist/` と `coverage/` は生成物として Git 管理しない。
- 設計・公開 API・リリース手順の文書は、リポジトリルートの `docs/` に配置する。
- npm に掲載する README は `src/README.md` に配置する。
- 開発、テスト、ビルド、パッケージ確認などの基本コマンドは、ルートの `Makefile` を介して実行できるようにする。
- Makefile から npm を実行する際は、`npm --prefix src` を基本とする。

## 開発するコンポーネント

### `<yn-text-field>` — 1行フォームユニット

- テキスト、メールアドレス、電話番号、URL など、1行の入力項目を構成する。
- label、入力コントロール、補助文、エラー表示をまとめる。

### `<yn-textarea-field>` — 複数行フォームユニット

- textarea を使用する複数行の入力項目を構成する。
- label、入力コントロール、補助文、エラー表示をまとめる。

### `<yn-smart-checkbox>` — スマートチェックボックス

- 通常のチェックボックスよりクリック可能な領域を広くする。
- ネイティブの checkbox を内包する。

### `<yn-smart-radio>` — スマートラジオボタン

- 通常のラジオボタンよりクリック可能な領域を広くする。
- ネイティブの radio を内包する。

### `<yn-terms-checkbox>` — 規約チェック

- 規約同意向けの、1項目のみで構成された `required` チェックボックスとする。

### `<yn-terms-panel>` — 規約小窓

- 規約をフォーム内にインライン表示する。
- 表示領域に上限を持ち、内容を縦スクロールできるようにする。

### `<yn-submit-button>` — 送信ボタン

- ネイティブの `button` 要素で構築する。
- 正常なフォーム送信が開始されたらスピナーを表示し、画面遷移が完了するまでボタンを無効化する。

### `<yn-form>` — フォームラッパー

- フォーム全体をラップする。
- HTML 標準バリデーションと独自エラー表示を統合する。
- 個別エラーとフォーム上部のエラー一覧を管理する。

### `<yn-fieldset>` — フィールドセット

- 住所など、関連する複数のフォーム項目をグループ化する薄いラッパーとする。
- 独自の凡例やレイアウト機能は将来構想とし、実装時期はロードマップ上で未定とする。

## JavaScript と CSS の公開

- パッケージルートの import で全要素を登録できるようにする。
- 個別の要素だけを import できるようにする。
- 全体 CSS とコンポーネント別 CSS をそれぞれ公開する。
- カスタム要素の登録は重複実行しても例外にならないようにする。
- 要素登録は副作用を伴うため、npm パッケージの tree shaking 設定で誤って除去されないようにする。

想定する JavaScript の利用方法:

```ts
import "@b4moss/yoshinani-form";
```

個別に利用する場合:

```ts
import "@b4moss/yoshinani-form/elements/yn-smart-checkbox";
```

## テスト方針

- テストフレームワークには Vitest を使用する。
- Custom Elements、DOM イベント、Light DOM およびフォーム連携を検証できる DOM テスト環境を使用する。
- 1関数または1メソッドを基本単位として、単体テストと結合テストを書く。
- 私有の薄い委譲処理に機械的なテストを増やすのではなく、属性、イベント、DOM、フォーム連携など、公開される振る舞いを優先して検証する。
- 各テスト対象につき、正常系を3ケース程度、異常系を5ケース程度用意する。ただし、対象の責務に存在しないケースを数合わせで作らない。
- コンポーネント単体のテストは実装ファイルに隣接して配置する。
- 複数コンポーネント間の連携は `src/tests/` に結合テストとして配置する。
- 初期段階では、テストカバレッジの数値目標や CI 上の閾値は設けない。

## v0.1.0 の完成条件

- 本仕様書で定義した9種類の要素を、最小限の公開属性・イベントで提供する。
- Light DOM とネイティブフォーム要素を利用する。
- HTML 標準バリデーションと独自エラー表示を連携させる。
- 全体および個別の JavaScript entry point を提供する。
- 全体および個別の CSS entry point を提供する。
- CSS Custom Properties、`@layer`、CSS Grid および Flexbox の基本構造を提供する。
- Vitest で各コンポーネントの公開される振る舞いを検証する。
- 全コンポーネントを確認できる最小デモを用意する。
- npm package としてビルドでき、`npm pack --dry-run` で梱包内容を確認できる。

## v0.2.0 の完成条件

v0.2.0 は公開 API の刷新と Storybook 導入を同時に行うマイナーバージョンとする。

### 公開 API の刷新

- 属性（プロパティ）と Light DOM 上の `slot="..."` 規約による宣言的 API を提供する。
- assist / error を名前付き子要素で表現し、error は `data-yn-when` による ValidityState 別メッセージをサポートする。
- ネイティブコントロールは「あれば使う / なければ生成」のハイブリッドとする。
- label・assist・error の `id` / `for` / `aria-describedby` 結線をコンポーネントが行う。
- v0.1.0 の記述方式からの移行方針を `docs/api.md` に記載する。
- 刷新後の API について Vitest で公開される振る舞いを検証する。

### Storybook

- Storybook を導入する（ローカル利用のみ）。
- 各コンポーネントについて、基本状態、主要なバリエーション、エラー状態、無効状態を確認できる Story を用意する。
- 内蔵 CSS を適用した状態で、コンポーネントを個別に確認できるようにする。
- CI による Storybook 静的 build、静的サイト公開、Visual Regression Test は v0.2.0 の対象外とする。
- v0.1.0 の最小デモ（`src/demo`）は維持し、v0.2.0 API の記述例へ更新する。

## v0.3.0 の完成条件

v0.3.0 は JSON Schema＋UI Schema によるフォーム生成 MVP と、非同期送信支援を同時に行う。

### フォーム生成

- JSON Schema 2020-12 の最小サブセット（root object、string/boolean、enum、required、minLength/maxLength/pattern、format email|uri）をサポートする。
- 別ファイルの UI Schema で順序、widget、assist、fieldset、full span、disabled を指定できる。
- `renderForm` / `createForm` を `@b4moss/yoshinani-form/schema` から公開する。
- 未対応 keyword / widget は明示的にエラーとする。
- `<yn-fieldset>` の legend / Grid（`data-yn-fieldset-grid` / `data-yn-full`）を生成に必要な範囲で正式化する。
- JSON Schema 検証結果を `setError` / `validateAll` / エラー一覧へ接続する。

### 非同期送信

- 検証成功時に `<yn-form>` が `yn-submit` カスタムイベントを発火する。
- `detail.respondWith(promise)` で Promise 完了まで送信ボタンをロックできる。
- キャンセルのみ（Promise なし）ではロックしない。未キャンセル時は native submit を継続する。

### 検証・文書

- Vitest で schema / renderer / yn-submit を検証する。
- demo と docs を v0.3 API に更新する。
- 既存の v0.2 手書き markup は壊さない。

## v0.4.0 の完成条件

v0.4.0 は表示・レイアウト改善と、入力フィードバック基盤を同時に行う。

### 必須 / 任意表示

- 必須 / 任意チップをラベルの左に、CSS `:has()` と `::before` で表示する。
- 対象は `yn-text-field` / `yn-textarea-field` / `yn-smart-checkbox` / `yn-smart-radio` / `yn-terms-checkbox`。
- radio はグループ見出し（`[data-yn-radio-legend]`）にグループ単位で表示し、選択肢ごとには出さない。

### 選択 UI

- スマートチェックボックス・ラジオに罫線、hover、selected（active）色、インライン表示を適用する。
- radio グループの選択肢は折り返し可能なインラインレイアウトにする。

### アシスト位置

- アシストメッセージをフィールド（control）の下、エラーメッセージの上に表示する。
- 手書き markup 互換のため、原則として CSS `order` で制御する。

### エラー一覧

- submit 時のバリデーション、各フィールドエラー、先頭エラー focus は維持する。
- クライアント検証の上部エラー一覧は自動表示しない。
- `slot="summary"` / `renderErrorSummary()` / `clearErrorSummary()` は残し、実装者が明示利用できるようにする。

### テキスト入力フィードバック

- `maxLength` のある 1 行・複数行テキストフィールドに `3/100` 形式のカウンタを表示する。
- 文字数は UTF-16 コード単位で数える。
- `minLength` 未達は、最初の blur または submit 後にカウンタを赤字化し、以後は入力中も更新する。
- textarea は `maxLength` を上限とするプログレスバーを control 下・assist 上に表示する。
- `maxLength` がなければカウンタとプログレスバーを表示しない。
- HTML の `no-counter` / `no-progress` と UI Schema の `counter` / `progress` で表示を制御できる。

### validity 表示

- 1 行・複数行テキストフィールドは、カウンタ右に validity ステータスを表示する。
- 初期状態は非表示とし、blur 後または submit 後に表示する。
- 一度表示した後は入力中も更新する。
- disabled の項目では表示しない。

### fieldset / legend

- `yn-fieldset` は配下コントロールの validity を集約し、legend 右にステータスを表示する。
- fieldset 内の項目間移動では表示を開始せず、フォーカスが fieldset 外へ移動した時点で表示する。
- submit 時は未操作でも表示し、以後は配下の入力に応じて更新する。
- schema の radio グループは `yn-fieldset` / `fieldset` / `legend` を生成する。

### 検証・文書

- Vitest / demo / Storybook / docs を v0.4 に更新する。
- 既存の v0.3 手書き markup と schema 生成 API を維持する。

## v0.5.0 の完成条件

v0.5.0 は既存 API と validation の動作を変えず、見た目とレイアウトを調整する。

### レイアウト・トークン

- テキストカウンタと assist / error を `1fr auto` の横並びにし、上辺をそろえる。
- validity 未表示時もテキストフィールドではアイコン幅を確保する。
- `--yn-radius: 4px` / `--yn-radius-small: 2px` を使い、ピル型角丸を廃止する。
- textarea プログレスバーの高さと上下余白をトークン化し、目安として約 2 倍にする。
- radio / checkbox / terms checkbox の左右 padding とマーク・ラベル gap を共通トークン化する。

### validity 表現

- 文字グリフの `✓` / `×` をインライン SVG へ置き換える。
- SVG 生成を内部モジュールに閉じ込め、将来の SVGLoader 差し替えに備える。
- 色とサイズは CSS から制御し、装飾用途として読み上げ対象外とする。

### 検証・文書

- Vitest / demo / Storybook / docs を v0.5 に更新する。
- JS / markup / validation 契約は v0.4.0 から不変とする。

## ロードマップ

今後ブラッシュアップする候補は [roadmap.md](./roadmap.md) で管理する。

## Pending — 今後決定する事項

### v0.1.0 で決定済みの事項

以下は v0.1.0 実装時に確定した。詳細は [api.md](./api.md) を参照する。

- 各コンポーネントの初期公開 API
- label とエラーの最低限の関連付け、およびフォーカス移動
- 対応ブラウザの最低ライン
- npm の JavaScript exports と CSS exports
- エラーメッセージの優先順位（`data-yn-error-message` / `validationMessage`）

### v0.2.0 で決定済みの事項

- プロキシ属性の最小一覧: `name`, `type`, `required`, `disabled`, `value`, `checked`, `label`, `autocomplete`, `inputmode`, `minlength`, `maxlength`, `pattern`, `placeholder`, `min`, `max`, `step`, `rows`, `cols`, `method`, `action`, `enctype`
- 名前付き領域: `label`, `assist`, `error`, `control`, `content`, `summary`（および無名 / default）
- `data-yn-when` キー: `valueMissing`, `typeMismatch`, `patternMismatch`, `tooShort`, `tooLong`, `rangeUnderflow`, `rangeOverflow`, `stepMismatch`, `badInput`, `customError`
- 互換方針: 薄い読み取り互換。既存のネイティブ control / form、`[data-yn-assist]` / `[data-yn-error-summary]` は受理する。空の `[data-yn-error]` 手書きは非推奨化し、コンポーネントがエラー表示先を用意する
- Storybook: ローカル利用のみ。CI・静的公開・Visual Regression なし
- 統合デモ: `src/demo` を維持し v0.2 markup へ更新する

### v0.3.0 以降の方針（決定済み）

実装時期の minor 番号は固定しない。プロダクトオーナーの判断で `0.x` を進める。

| 項目 | 方針 |
| --- | --- |
| npm 初回公開 | フォーム UI 部品＋検証支援に限定 |
| フォーム生成 | JSON Schema 準拠＋別ファイルの UI Schema。プロダクトとして実装する |
| a11y | 現状の最低限を維持。WCAG 等の詳細基準は後回し |
| `yn-fieldset` | スキーマ生成と同じタイミングで legend / Grid を本格実装 |
| テーマ | 当面 `--yn-*` の 1 テーマを公式化。将来 light / dark |
| バリデーション | 当面 Constraint Validation。スキーマ導入時に JSON Schema 検証。`setCustomValidity` フックは将来実装として残す |
| 非同期送信 | `yn-form` の拡張イベントと Promise 完了までのボタンロックを後続で提供 |
| 多言語化 | 当面なし。文言は著者任せ |
| FW ラッパー | 当面なし |
| Shadow DOM / FACE | 当面なし。Light DOM を維持 |
| テスト強化 | Vitest のみ。カバレッジ閾値なし |
| CDN / UMD | 当面なし。npm + ESM のみ |
| v1.0.0 | 完成条件は現時点で固定しない。PO 判断。`0.x` 長期化は許容 |

### v0.3.0 で決定済みの事項

- UI Schema の MVP フォーマット（order / fields / fieldsets / submit / form）
- `yn-submit` イベント契約（`respondWith`、cancelable、native 共存）
- schema 公開入口: `@b4moss/yoshinani-form/schema`

### v0.4.0 で決定済みの事項

詳細は [roadmap.md](./roadmap.md) を参照する。

- 必須 / 任意チップ、選択 UI、アシスト位置、クライアント検証の上部一覧自動表示廃止（summary API は残す）
- テキストカウンタ / プログレスバー / validity 表示の契約（フラグ名・文字数・表示タイミング・fieldset 集約）

### v0.5.0 で決定済みの事項

- カウンタレイアウトは CSS Grid `1fr auto`、validity 未表示時もテキストフィールドでは幅確保
- 角丸は `--yn-radius` / `--yn-radius-small`。ピル型は廃止
- progress / choice の余白・高さは専用トークンで管理
- validity は当面インライン SVG。共通 SVGLoader は将来差し替え

### 未決のまま残す事項

- light / dark のトークン設計詳細と投入時期
- `setCustomValidity` フックの公開 API 形状
- `$ref` / nested object / 配列 / 条件分岐などスキーマ拡張の優先順位
