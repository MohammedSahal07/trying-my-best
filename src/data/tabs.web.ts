import type { TabMessage } from './tabs';

export type { TabMessage };

const channel =
  typeof BroadcastChannel === 'undefined' ? null : new BroadcastChannel('trying-my-best');

export const announce = (m: TabMessage): void => channel?.postMessage(m);
export const listen = (fn: (m: TabMessage) => void): void => {
  channel?.addEventListener('message', (e) => fn(e.data as TabMessage));
};
