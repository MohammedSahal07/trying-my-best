import type { StoredRec } from '@/core/types';
import type { RecordStorage } from './storage.types';

/** Browsers: IndexedDB, which is private to this site and this browser. */
const DB_NAME = 'trying-my-best';
const STORE = 'records';
type Row = StoredRec & { space: string };

let opening: Promise<IDBDatabase | null> | null = null;
const memory = new Map<string, Map<string, StoredRec>>();

function open(): Promise<IDBDatabase | null> {
  opening ??= new Promise((resolve) => {
    try {
      const req = window.indexedDB.open(DB_NAME, 1);
      req.onupgradeneeded = () => {
        const store = req.result.createObjectStore(STORE, { keyPath: ['space', 'id'] });
        store.createIndex('space', 'space');
      };
      req.onsuccess = () => {
        // Ask the browser not to clear our records when space runs low.
        navigator.storage?.persist?.().catch(() => undefined);
        resolve(req.result);
      };
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
  return opening;
}

const finished = (tx: IDBTransaction) =>
  new Promise<void>((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error ?? new Error('The browser stopped the save.'));
  });

export const storage: RecordStorage = {
  persistent: true,
  keepsOrder: true,
  async load(space) {
    const db = await open();
    if (!db) {
      storage.persistent = false;
      return [...(memory.get(space)?.values() ?? [])];
    }
    return new Promise((resolve, reject) => {
      const req = db.transaction(STORE).objectStore(STORE).index('space').getAll(space);
      req.onsuccess = () =>
        resolve(
          (req.result as Row[]).map(({ id, kind, data, updatedAt, dirty }) => ({
            id,
            kind,
            data,
            updatedAt,
            dirty,
          }))
        );
      req.onerror = () => reject(req.error);
    });
  },
  async save(space, recs) {
    const db = await open();
    if (!db) {
      const map = memory.get(space) ?? new Map();
      recs.forEach((r) => map.set(r.id, r));
      memory.set(space, map);
      return;
    }
    const tx = db.transaction(STORE, 'readwrite');
    const store = tx.objectStore(STORE);
    for (const r of recs) store.put({ ...r, space });
    // Finishes at once, so the last tap is kept even if the page is closed right after it.
    tx.commit?.();
    return finished(tx);
  },
  async clear(space) {
    memory.delete(space);
    const db = await open();
    if (!db) return;
    const tx = db.transaction(STORE, 'readwrite');
    const req = tx.objectStore(STORE).index('space').openKeyCursor(space);
    req.onsuccess = () => {
      const cursor = req.result;
      if (!cursor) return;
      tx.objectStore(STORE).delete(cursor.primaryKey);
      cursor.continue();
    };
    return finished(tx);
  },
};
