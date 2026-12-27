import type { StoredRec } from '@/core/types';

/** Keeps several open browser tabs in step. Phones have one window, so this does nothing there. */
export type TabMessage = { space: string; recs: StoredRec[] };
export const announce = (_: TabMessage): void => undefined;
export const listen = (_: (m: TabMessage) => void): void => undefined;
