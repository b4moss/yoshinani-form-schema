# リリース手順（v0.1.0 以降）

## 前提

- パッケージルートは `src/`
- ルートの `Makefile` から操作する
- 正式な「リリース」判断はプロダクトオーナーが行う（`0.x` の間は minor をインクリメント）
- `0.x` が長く続くことは許容する。v1.0.0 の完成条件は状況に応じて PO が判断する

## ローカル検証チェックリスト

```bash
make install
make typecheck
make test
make build
make pack
```

追加で確認:

- `git diff --check`
- `src/demo` で全要素の目視確認（`make dev`）
- Storybook のローカル起動確認（`make storybook`）。CI 公開・Visual Regression は不要
- `npm pack --dry-run` の梱包に `dist/**` と `README.md` が含まれること
- JS / CSS の exports が [api.md](./api.md) と一致すること

## バージョン上げ

1. `docs/main.md` の完成条件・Pending を確認する
2. `src/package.json` の `version` を更新する（SemVer）
3. 変更に応じて `docs/api.md` / README を更新する
4. 上記検証をすべて通す
5. タグと npm publish はオーナー判断後に実施する（本リポジトリの作業者は依頼があるまで publish しない）

## npm publish（実施時）

```bash
cd src
npm publish --access public
```

`publishConfig.access` は `public`。

## v0.2.0

- 公開 API を属性 + Light DOM `slot` 規約 + ハイブリッドコントロールへ刷新
- Storybook はローカル利用のみ（`make storybook`）
- 統合デモ（`src/demo`）は維持

## v0.3.0

- JSON Schema + UI Schema による `renderForm` / `createForm`
- `yn-submit` + `respondWith` による非同期送信ロック
- fieldset legend / Grid の生成向け正式化

## v0.4.0

- 必須 / 任意チップ（CSS `:has()`）
- スマートチェックボックス・ラジオの見た目改善
- アシストメッセージ位置の整理（control 下・error 上）
- submit 時の上部エラー一覧自動表示を廃止（summary API は残す）
- radio グループ見出し（`data-yn-radio-legend`）と fieldset / legend 化
- `maxLength` ベースのテキストカウンタ
- textarea の文字数プログレスバー
- blur / submit 後のフィールド validity アイコン
- fieldset / legend の集約 validity
- UI Schema `counter` / `progress` と HTML `no-counter` / `no-progress`

## v0.5.0

- カウンタと assist / error を `1fr auto` の横並びに調整
- `--yn-radius` / `--yn-radius-small` へ角丸を統一（ピル型を廃止）
- textarea プログレスバーの高さ・上下余白をトークン化して拡大
- radio / checkbox / terms checkbox の padding / gap を共通トークン化
- validity をインライン SVG 化し、差し替え可能な内部抽象を追加

### v0.5.0 目視チェック

- Storybook: text / textarea のカウンタ配置、progress 余白、fieldset SVG、choice 長短ラベル
- demo（`make dev`）: 一画面で角丸・余白・SVG validity を確認
