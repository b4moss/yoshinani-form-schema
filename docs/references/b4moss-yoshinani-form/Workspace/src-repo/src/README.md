# @b4moss/yoshinani-form

Light DOM のフォーム用 Web Components。属性と `slot` 規約で宣言し、ネイティブコントロールは「あれば使う / なければ生成」します。v0.5 は見た目調整（カウンタ配置、角丸、プログレス余白、choice 余白、SVG validity）であり、JS / markup / validation 契約は v0.4 と互換です。

## Install

```bash
npm install @b4moss/yoshinani-form
```

## JavaScript

```ts
import "@b4moss/yoshinani-form";
```

個別登録:

```ts
import "@b4moss/yoshinani-form/elements/yn-form";
import "@b4moss/yoshinani-form/elements/yn-text-field";
import "@b4moss/yoshinani-form/elements/yn-submit-button";
```

**CSS は JavaScript から自動では読み込まれません。**

## CSS

```css
@import "@b4moss/yoshinani-form/styles.css";
```

自前 CSS のみでも、検証とエラー表示の JS 挙動は動作します。

## Markup（手書き）

```html
<yn-form method="post" action="/submit">
  <yn-text-field name="name" label="氏名" required minlength="2" maxlength="40">
    <p slot="assist">本名を入力してください</p>
    <span slot="error" data-yn-when="valueMissing">氏名を入力してください</span>
  </yn-text-field>

  <yn-fieldset data-yn-radio-group label="連絡方法">
    <fieldset>
      <legend data-yn-radio-legend>連絡方法</legend>
      <div data-yn-radio-options>
        <yn-smart-radio name="contact" value="email" label="メール" required></yn-smart-radio>
        <yn-smart-radio name="contact" value="phone" label="電話"></yn-smart-radio>
      </div>
    </fieldset>
  </yn-fieldset>

  <yn-textarea-field name="message" label="メッセージ" maxlength="200">
    <p slot="assist">カウンタとプログレスバーが表示されます</p>
  </yn-textarea-field>

  <yn-terms-checkbox name="agreement" label="利用規約に同意する">
    <span slot="error" data-yn-when="valueMissing">同意が必要です</span>
  </yn-terms-checkbox>

  <yn-submit-button label="送信する"></yn-submit-button>
</yn-form>
```

## Schema 生成

```ts
import { renderForm } from "@b4moss/yoshinani-form/schema";

const form = renderForm(jsonSchema, uiSchema, document.querySelector("#app")!);

form.addEventListener("yn-submit", (event) => {
  event.preventDefault();
  event.detail.respondWith(fetch("/api", { method: "POST", body: event.detail.formData }));
});
```

公開 API の詳細はリポジトリの `docs/api.md` を参照してください。

## Elements

- `yn-text-field`
- `yn-textarea-field`
- `yn-smart-checkbox`
- `yn-smart-radio`
- `yn-terms-checkbox`
- `yn-terms-panel`
- `yn-submit-button`
- `yn-form`
- `yn-fieldset`
