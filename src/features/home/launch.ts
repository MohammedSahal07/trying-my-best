/*
 * The opening animation plays once each time the app is launched. Browsers forget this note when the tab or the
 * installed app is closed, but keep it when the page is refreshed. Phones forget it when the app closes.
 */
const KEY = 'trying-my-best-opened';
let opened = false;

export function isLaunch() {
  if (opened) return false;
  try {
    return !globalThis.sessionStorage?.getItem(KEY);
  } catch {
    return true; // Some private windows do not allow this storage.
  }
}

export function launched() {
  opened = true;
  try {
    globalThis.sessionStorage?.setItem(KEY, '1');
  } catch {
    // Then the note above is enough until the page is refreshed.
  }
}
