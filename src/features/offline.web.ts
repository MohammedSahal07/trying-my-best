import { toast } from '@/ui/feedback';
import { listenForInstall } from './installEvent';

listenForInstall();

/** Keeps a copy of the app in the browser, so it opens without internet, and offers updates when they are ready. */
export function startOffline() {
  if (__DEV__ || !('serviceWorker' in navigator)) return;

  const base = process.env.EXPO_BASE_URL ?? '';
  let reloading = false;
  let updating = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!updating || reloading) return;
    reloading = true;
    window.location.reload();
  });

  const offer = (worker: ServiceWorker) =>
    toast('A new version of the app is ready.', {
      label: 'Update',
      run: () => {
        updating = true;
        worker.postMessage('update');
      },
    });

  navigator.serviceWorker
    .register(`${base}/sw.js`, { scope: `${base}/` })
    .then((reg) => {
      if (reg.waiting && navigator.serviceWorker.controller) offer(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const worker = reg.installing;
        worker?.addEventListener('statechange', () => {
          if (worker.state === 'installed' && navigator.serviceWorker.controller) offer(worker);
        });
      });
      // An installed app can stay open for days, so look for updates when it comes back into view.
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'visible') void reg.update().catch(() => undefined);
      });
    })
    .catch(() => undefined);
}
