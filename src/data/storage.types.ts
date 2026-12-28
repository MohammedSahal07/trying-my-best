import type { StoredRec } from '@/core/types';

/**
 * Where records live on the device. Each account has its own "space", so two people who sign in on
 * the same device never see each other's records. "local" is the space used without an account.
 */
export interface RecordStorage {
  /** false when the browser refuses storage: records then last only until the page is closed. */
  persistent: boolean;
  /** true when saves that are started together are still written in the order they were started. */
  keepsOrder: boolean;
  load(space: string): Promise<StoredRec[]>;
  save(space: string, recs: StoredRec[]): Promise<void>;
  clear(space: string): Promise<void>;
}
