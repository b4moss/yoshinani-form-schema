import { renderForm } from '../schema';

const schema = {
  type: 'object' as const,
  title: 'デモ申込',
  properties: {
    name: { type: 'string' as const, title: '氏名', minLength: 1, maxLength: 40 },
    email: { type: 'string' as const, title: 'メール', format: 'email' as const },
    message: {
      type: 'string' as const,
      title: 'メッセージ',
      minLength: 5,
      maxLength: 160,
    },
    contact: {
      type: 'string' as const,
      title: '連絡方法',
      enum: ['email', 'phone'],
    },
    newsletter: { type: 'boolean' as const, title: 'お知らせを受け取る' },
    agreement: { type: 'boolean' as const, title: '利用規約に同意する' },
  },
  required: ['name', 'email', 'message', 'contact', 'agreement'],
};

const uiSchema = {
  order: ['name', 'email', 'message', 'contact', 'newsletter', 'agreement'],
  fields: {
    name: { fieldset: 'basic', full: true, assist: '本名を入力してください' },
    email: { fieldset: 'basic', widget: 'email' as const },
    message: {
      fieldset: 'basic',
      widget: 'textarea' as const,
      full: true,
      assist: '5〜160文字。カウンタとプログレスを確認できます',
    },
    contact: { fieldset: 'prefs' },
    newsletter: { fieldset: 'prefs' },
    agreement: { widget: 'terms-checkbox' as const },
  },
  fieldsets: [
    { name: 'basic', label: '基本情報' },
    { name: 'prefs', label: '希望連絡方法' },
  ],
  submit: { label: '送信する' },
  form: { method: 'post', action: '#' },
};

const root = document.querySelector('#schema-root');
if (root) {
  const form = renderForm(schema, uiSchema, root);
  form.addEventListener('yn-submit', ((event: CustomEvent) => {
    event.preventDefault();
    event.detail.respondWith(
      new Promise<void>((resolve) => {
        window.setTimeout(() => {
          window.alert('デモ: 非同期送信が完了しました');
          resolve();
        }, 600);
      }),
    );
  }) as EventListener);
}
