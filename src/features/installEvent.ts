type InstallEvent = Event & { prompt: () => Promise<void>; userChoice: Promise<{ outcome: string }> };

/*
 * Chrome and Edge tell the page once, soon after it opens, that the app can be installed. This file is
 * loaded with the first screen, so the message is caught even when the settings page is opened much later.
 */
let ready: InstallEvent | null = null;
const listeners = new Set<() => void>();
const change = (e: InstallEvent | null) => {
  ready = e;
  listeners.forEach((l) => l());
};

export function listenForInstall() {
  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    change(e as InstallEvent);
  });
  window.addEventListener('appinstalled', () => change(null));
}

export const installEvent = () => ready;
export function onInstallChange(listener: () => void) {
  listeners.add(listener);
  return () => void listeners.delete(listener);
}
