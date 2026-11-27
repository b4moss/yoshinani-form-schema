import '../index';

for (const formHost of document.querySelectorAll('yn-form')) {
  formHost.addEventListener('yn-submit', ((event: CustomEvent) => {
    event.preventDefault();
    event.detail.respondWith(
      new Promise<void>((resolve) => {
        window.setTimeout(() => {
          const status = document.createElement('p');
          status.textContent =
            'デモ: yn-submit + respondWith で非同期送信をシミュレートしました。';
          formHost.after(status);
          resolve();
        }, 600);
      }),
    );
  }) as EventListener);
}
