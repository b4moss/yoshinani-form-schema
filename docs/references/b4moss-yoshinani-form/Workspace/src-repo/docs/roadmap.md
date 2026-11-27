# ロードマップ

この文書は、v0.3.0 以降のブラッシュアップ項目と実装予定バージョンを管理する。

## v0.4.0 — 表示改善と入力フィードバック（実装済み）

表示・レイアウト改善と、入力中のフィードバック基盤をまとめて実装した。完成条件は [main.md](./main.md) の「v0.4.0 の完成条件」を参照する。

### 必須 / 任意表示

- 必須 / 任意のチップをラベルの左に表示する。
- JavaScript や HTML へのベタ書きで指定せず、CSS の `:has()` などを使って表現する。
- radio はグループ見出し（`data-yn-radio-legend`）にグループ単位で表示する。

### スマートチェックボックス・ラジオボタン

- 薄い罫線を付け、クリッカブル領域を分かりやすくする。
- マウスホバー時は薄く色を付ける。
- selected の場合は、ホバー時とは異なる active 用の色を付ける。
- 基本表示はインラインとし、横幅は成り行きにする。
- radio グループは折り返し可能なインラインレイアウトにする。

### アシストメッセージの位置

- フィールドの下、エラーメッセージの上に表示する。
- 手書き markup との互換性を維持するため、原則として CSS の表示順で制御する。

### submit 時の全体バリデーション

- submit 時のバリデーション、各フィールドのエラー表示、先頭エラーへのフォーカスは維持する。
- クライアント検証のエラーメッセージは各フィールドの下に表示するのみとし、フォーム上部には自動では一覧表示しない。
- `slot="summary"`、`renderErrorSummary()`、`clearErrorSummary()` などの API は残し、実装者がサーバーエラーやフラッシュメッセージ用途で明示的に利用できるようにする。
- 自動生成していたエラー一覧ホストの扱い、スタイル、テスト、文書を整理する。

### テキストカウンタ

- フィールド右下に小さく `3/100` のような形式で表示し、上限値には `maxLength` を利用する。
- `maxLength` が指定されていない場合は表示しない。
- `minLength` を満たしていない場合はエラー表示として赤字にする。
- 文字数は UTF-16 コード単位（ネイティブ `value.length` / `maxLength` 準拠）で数える。
- 有効 / 無効フラグのデフォルトは有効とする。

### テキストカウントプログレスバー

- textarea の場合、現在の文字入力数をプログレスバーで表示する。
- フィールドの下、アシストメッセージの上に表示する。
- `maxLength` が指定されていない場合は表示しない。
- 有効 / 無効フラグのデフォルトは有効とする。

### 各項目の validity 表示

- 1 行・複数行テキストフィールドでは、テキストカウンタの右にチェックマークまたは × のステータスアイコンを表示する。
- validity 表示は、テキストカウンタが非表示の場合でも表示する。
- 初期表示では非表示とする。
- フォーカス離脱（blur）時のバリデーション発火で判定し、その直後に表示する。
- 一度表示した後は、入力中もリアルタイムに更新する。
- submit 時は未操作でも判定する。
- `minLength` 未達によるカウンタの赤字表示も、同じタイミング（最初の blur または submit 後、以後は入力中も更新）とする。

### fieldset / legend の validity 表示

- `fieldset` を「住所」「連絡方法」などの入力単位、`legend` をその見出しとして扱う。
- radio / checkbox の単一設問も、必要に応じて `fieldset` / `legend` でまとめ、同じ仕組みを使う。
- legend 右のステータスは、配下フィールド全体の集約 validity を表す。
- fieldset 内の項目間を移動している間は判定を確定しない。
- フォーカスが fieldset の外へ出た時点で初めて表示する。
- 一度表示した後は、配下の入力に応じてリアルタイム更新する。
- submit 時は未操作でも判定する。

### 有効 / 無効フラグ

- 所属は UI Schema と、対応する HTML 属性とする。JSON Schema には置かない。
- UI Schema は肯定形: `counter` / `progress`（デフォルト有効）。
- HTML 属性は否定形: `no-counter` / `no-progress`（付与時に無効）。

## v0.5.0 — UI の視覚調整（実装済み）

既存 API と validation の動作を変えず、見た目とレイアウトの修正をまとめた。完成条件は [main.md](./main.md) の「v0.5.0 の完成条件」を参照する。

### テキストカウンタのレイアウト

- テキストカウンタの上辺を、アシストメッセージおよびエラーメッセージの上辺とそろえる。
- CSS Grid の `grid-template-columns: 1fr auto` で、メッセージ領域とカウンタ領域を横並びにする。
- メッセージ領域を可変、カウンタ領域を内容幅とし、固定比率にはしない。
- カウンタ領域には想定桁数に応じた `min-width` を持たせる。
- validity アイコンが非表示の初期状態でも、固定幅のアイコン領域を確保する。
- カウンタがフィールド右端より少し左へずれて見える状態を正とする。

### 角丸

- ピルボックス型の角丸を廃止する。
- 原則として `--yn-radius: 4px` を使う。
- チップラベルなどの小さい要素には `--yn-radius-small: 2px` を使う。
- 個別の大きな角丸指定は上記トークンへ整理する。

### テキストカウントプログレスバー

- 高さを `--yn-progress-height` へ切り出し、現在の約 2 倍を目安に増やす。
- フィールドとの間隔もトークンで管理し、現在の約 2 倍を目安に広げる。
- プログレスバー下の余白も、上下が均等に見えるよう調整する。

### radio / checkbox 項目の余白

- 左右の padding をそろえる。
- マークとラベルの gap を、現在の約半分を目安に狭める。
- `yn-smart-radio` / `yn-smart-checkbox` / `yn-terms-checkbox` で共通の padding / gap トークンを使う。

### validity アイコン

- 文字グリフの `✓` / `×` をインライン SVG へ置き換える。
- SVG の生成処理を 1 関数または 1 モジュールに閉じ込め、将来 SVGLoader へ差し替えられる内部抽象を設ける。
- 色とサイズは CSS から制御し、装飾用途として読み上げ対象外にする。

### 完了条件

- カウンタ、メッセージ、validity アイコンの配置が崩れない。
- 角丸と choice 系の余白が共通トークンへ統一される。
- プログレスバーの太さと上下余白が均等に見える。
- validity アイコンにフォント依存の字形差がない。
- 既存 markup / JavaScript API / validation の挙動を壊さない。

## v0.6.0 — radio グループエラー

radio の validation エラーを、個別選択肢ではなくグループ全体で所有・表示する。

### 現行仕様

- schema renderer は radio グループを `yn-fieldset[data-yn-radio-group]` と native `fieldset` / `legend` / `[data-yn-radio-options]` で生成する。
- `required` は同名 radio の先頭要素に付与し、native radio group の Constraint Validation を利用する。
- `<yn-form>` の `validateAll()` は同名 radio を 1 グループとして一度だけ検証する。
- エラー表示先は先頭の `yn-smart-radio` が持つ `[data-yn-error]` であるため、エラー発生時に先頭選択肢だけが横へ伸びる。
- legend 右の validity は fieldset 全体を集約しているが、エラーメッセージの所有先とは一致していない。

### 採用方針

- fieldset に radio 専用のグループエラー表示先を追加する。
- `[data-yn-radio-options]` の後、fieldset の最下部に `[data-yn-group-error]` を置く。
- `validateAll()` は radio group を検出し、エラーを個別 radio ではなく group host へ設定する。
- エラー ID を各 radio の `aria-describedby` に追加する。
- 現在の markup と custom element を維持する。

### 将来候補

- checkbox group など共通要件が増えた場合は、`yn-fieldset` の汎用 group validation API または `yn-radio-group` 新設を再検討する。
- CSS だけで先頭 radio のエラーを全幅化する方法は、ARIA と所有関係が不自然なため採用しない。

### 完了条件

- radio エラー表示によって個別選択肢の横幅が変わらない。
- エラーメッセージが options の下にグループ単位で表示される。
- 各 radio とグループエラーがアクセシブルに関連付けられる。
- 手書き markup と schema 生成の双方で動作する。

## v0.7.0 — form validity と submit の連動

オプトイン時のみ、form 全体が invalid の間は submit を disabled にする。

### 動作

- `<yn-form>` の属性で有効化する。
- disabled 中の submit に assist / error メッセージ領域を設け、押せない理由を表示できるようにする。
- submit control とメッセージを `aria-describedby` で関連付ける。
- native disabled control はフォーカスできないため、メッセージを文書の読み上げ順に置き、必要に応じて live region を使う。
- JavaScript が無効な場合は submit 可能とし、native HTML form validation に委ねる。
- 入力中の validity 更新は debounce し、ボタン状態のちらつきを抑える。
- 著者が明示した disabled と自動 disabled を区別し、自動状態解除時に著者指定を壊さない。
- 非同期 submit のロック状態と validity による disabled 状態を独立して管理する。

### 実装前に確定する事項

- `<yn-form>` のオプトイン属性名
- submit の assist / error に使う slot または属性
- debounce の既定時間
- schema validation を再評価するタイミング

### 完了条件

- opt-in なしでは v0.6 以前の submit 動作を維持する。
- opt-in 時は form validity に応じて submit の disabled が更新される。
- disabled 理由が視覚表示と支援技術の双方へ伝わる。
- 著者指定 disabled、validity disabled、非同期ロックが競合しない。

## 長期展望（バージョン未割り当て）

- `yoshinani-form` とは別に、汎用 UI コンポーネント集とタイポグラフィのデザインシステムを作る。
- `SVGLoader` は汎用 UI 側または共通基盤へ置き、yoshinani-form から利用する形を目指す。
- パッケージ間のバージョン整合と横断リファクタを容易にするため、monorepo を第一候補とする。
- pnpm workspace または npm workspaces を候補とする。
- 依存方向は一方向の DAG に固定し、下位レイヤーから上位レイヤーへの依存を作らない。
- 基盤から利用側へ、`tokens → svg-loader → ui → yoshinani-form` のレイヤー順を基本案とする。
- CSS トークンは将来的にデザインシステム側が所有し、yoshinani-form は消費側になる形を理想とする。
- 現在の `--yn-*` を将来移行できるよう、トークンのプレフィックス戦略と互換期間を事前に設計する。

## 未決のまま残す事項

- v0.7.0 の属性名、メッセージ API、debounce 時間
- npm パッケージの分割単位と monorepo 内の公開単位
- SVGLoader の公開 API と配布方式
