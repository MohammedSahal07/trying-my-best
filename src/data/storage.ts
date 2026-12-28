import * as SQLite from 'expo-sqlite';
import type { Kind, StoredRec } from '@/core/types';
import type { RecordStorage } from './storage.types';

/** Phones: one SQLite database in the app's private folder. */
let opening: Promise<SQLite.SQLiteDatabase> | null = null;

function open() {
  opening ??= (async () => {
    const db = await SQLite.openDatabaseAsync('trying-my-best.db');
    await db.execAsync(`
      PRAGMA journal_mode = WAL;
      CREATE TABLE IF NOT EXISTS records (
        space TEXT NOT NULL,
        id TEXT NOT NULL,
        kind TEXT NOT NULL,
        data TEXT,
        updated_at INTEGER NOT NULL,
        dirty INTEGER NOT NULL,
        PRIMARY KEY (space, id)
      );
    `);
    return db;
  })();
  opening.catch(() => (opening = null));
  return opening;
}

type Row = { id: string; kind: Kind; data: string | null; updated_at: number; dirty: number };

export const storage: RecordStorage = {
  persistent: true,
  keepsOrder: false,
  async load(space) {
    const db = await open();
    const rows = await db.getAllAsync<Row>('SELECT id, kind, data, updated_at, dirty FROM records WHERE space = ?', space);
    return rows.map((r) => ({
      id: r.id,
      kind: r.kind,
      data: r.data == null ? null : JSON.parse(r.data),
      updatedAt: r.updated_at,
      dirty: r.dirty === 1,
    })) as StoredRec[];
  },
  async save(space, recs) {
    const db = await open();
    await db.withExclusiveTransactionAsync(async (tx) => {
      const st = await tx.prepareAsync(
        `INSERT INTO records (space, id, kind, data, updated_at, dirty) VALUES (?, ?, ?, ?, ?, ?)
         ON CONFLICT (space, id) DO UPDATE SET
           kind = excluded.kind, data = excluded.data,
           updated_at = excluded.updated_at, dirty = excluded.dirty`
      );
      try {
        for (const r of recs) {
          await st.executeAsync([
            space,
            r.id,
            r.kind,
            r.data == null ? null : JSON.stringify(r.data),
            r.updatedAt,
            r.dirty ? 1 : 0,
          ]);
        }
      } finally {
        await st.finalizeAsync();
      }
    });
  },
  async clear(space) {
    const db = await open();
    await db.runAsync('DELETE FROM records WHERE space = ?', space);
  },
};
