# 1行フィールド UI 仕様書

> カスタム要素: **`ys-inline-input`**
> パッケージ方針: [`docs/ui.md`](../../ui.md) · 決定ログ: [`docs/decisions.md`](../../decisions.md)

## 決定事項（確定）

### 作者 API の子要素（投入口）

- 旧稿の `slot="…"` 表記は **見直し中**（Shadow DOM の `slot` ではないため、属性名・契約を別途確定する）
- 確定後、本節とサンプルを更新する

### エラー表示

- エラー文言ノードは **常に DOM に存在**させる（条件ごとの差し替え insert/remove はしない）
- 表示切替の正は **`hidden` 属性**（CSS の `display: none` はそれに追従してよい）
- 必要に応じて非表示時は `aria-hidden="true"` も付与する（詳細は a11y 節で最終調整）
- どの条件を見せるかは **active な条件 ID** で制御する（例: `data-ys-error-type` と対応）
- **検証ロジック自体はホスト / ランタイム責務**。本部品は文言スロットの箱と表示状態の反映に留める
- リアルタイム感は DOM の挿入ではなく、ホスト（または部品の薄い橋渡し）が active ID を更新することで出す

### テキストカウンタ

| 条件 | 表示 |
| --- | --- |
| `maxlength` あり（デフォルト） | 表示する |
| `maxlength` なし | 表示しない |
| `text-counter="false"`（名称は実装時に属性形を確定） | **強制非表示**（`maxlength` があっても出さない） |

- `current` は内部 `<input>` の値長を部品が更新する
- `maxlength` なしでカウンタだけ ON、は **第一弾ではサポートしない**（`maxlength` が前提）

### a11y

- 第一弾の本文では詳細を詰めない。末尾のメモに残し、コンポーネント一式の最後にまとめて確定する
- エラーを `hidden` 方式にする前提で、後で見る点:
  - 表示中エラーだけを `aria-describedby` で input に紐づけるか
  - 出し分け時に live region が必要か

### 未確定（後続）

- 子要素の投入口の属性名と契約（上述）
- host → 内部 `<input>` への転送属性一覧（`type` / `name` / `required` / `minlength` / `maxlength` 等）と属性名の統一（`max-length` vs `maxlength` など）
- `<label>` の範囲（メッセージ類を包むか否か）
- active な条件 ID の具体 API（属性名、複数同時表示の可否）
- `data-ys-error-type` と schema 条件 ID（`maxLength` 等）の正規化表

---

## サンプル（草稿）

> 投入口の `slot=` は見直し中。rendered 構造・class 名のイメージ用。

### 作者マークアップ（input）

```html
<ys-inline-input
  type="text"
  minlength="2"
  max-length="10"
  label="名前"
  name="userName"
  required
>
  <p slot="assist-message">アシストメッセージその１です</p>
  <p slot="assist-message">アシストメッセージその2です</p>
  <p slot="error-message" data-ys-error-type="required">この項目は必須項目です</p>
  <p slot="error-message" data-ys-error-type="maxlength">最大文字数を超えています</p>
  <p slot="error-message" data-ys-error-type="minlength">最小文字数に足りません</p>
</ys-inline-input>
```

### 公開 DOM（rendered）

```html
<ys-inline-input
  type="text"
  minlength="2"
  max-length="10"
  label="名前"
  required
>
  <label>
    <span class="label-text">名前</span>
    <input type="text" minlength="2" maxlength="10" name="userName" required />
    <div class="ui-section">
      <div class="assist-messages">
        <p class="assist-message">アシストメッセージその１です</p>
        <p class="assist-message">アシストメッセージその2です</p>
      </div>
      <div class="error-messages">
        <!-- 非 active は hidden。例: required のみ active -->
        <p class="error-message" data-ys-error-type="required">この項目は必須項目です</p>
        <p class="error-message" data-ys-error-type="maxlength" hidden>最大文字数を超えています</p>
        <p class="error-message" data-ys-error-type="minlength" hidden>最小文字数に足りません</p>
      </div>
      <span class="text-counter">
        <span class="current">2</span>
        <span class="divider">/</span>
        <span class="maxlength">10</span>
      </span>
    </div>
  </label>
</ys-inline-input>
```

## a11y メモ（後回し）

- [ ] `aria-describedby`（assist / 表示中 error）
- [ ] エラー領域の live region 要否
- [ ] カウンタを読み上げ対象に含めるか
- [ ] label 関連付け（`for` / 包む範囲）
