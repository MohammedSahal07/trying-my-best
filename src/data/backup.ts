import { KINDS, type Kind, type KindMap, type StoredRec } from '@/core/types';
import { allRows, commit, eraseCurrentSpace, LOCAL_SPACE, settled, useData, type Change } from './store';

/*
 * A backup is one readable JSON file with every record. The user decides where it is kept.
 */

const APP = 'trying-my-best';
type Backup = { app: typeof APP; version: 1; savedAt: string; records: Pick<StoredRec, 'id' | 'kind' | 'data' | 'updatedAt'>[] };

export function makeBackup(): { text: string; count: number } {
  const records = allRows()
    .filter((r) => r.data != null)
    .map(({ id, kind, data, updatedAt }) => ({ id, kind, data, updatedAt }));
  const backup: Backup = { app: APP, version: 1, savedAt: new Date().toISOString(), records };
  return { text: JSON.stringify(backup, null, 1), count: records.length };
}

/** Reads a backup file. Throws a message that can be shown when the file is not one of ours. */
export function readBackup(text: string): Backup['records'] {
  let file: Partial<Backup>;
  try {
    file = JSON.parse(text) as Partial<Backup>;
  } catch {
    throw new Error('This file is not a backup from this app.');
  }
  if (file?.app !== APP || !Array.isArray(file.records)) throw new Error('This file is not a backup from this app.');
  if (file.version !== 1) throw new Error('This backup was made by a newer version of the app. Update the app first.');
  const kinds = new Set<string>(KINDS);
  return file.records.filter(
    (r) =>
      r &&
      typeof r.id === 'string' &&
      r.id.length > 0 &&
      r.id.length <= 200 &&
      kinds.has(r.kind) &&
      r.data != null &&
      typeof r.data === 'object' &&
      Number.isFinite(r.updatedAt)
  );
}

/**
 * Puts records from a backup back. Records that are missing or deleted here come back. When a record
 * exists in both places, the version that was edited last stays. Returns how many records changed.
 */
export function restore(records: Backup['records']): number {
  const here = new Map(allRows().map((r) => [r.id, r]));
  const changes = records
    .filter((r) => {
      const mine = here.get(r.id);
      return !mine || mine.data == null || r.updatedAt > mine.updatedAt;
    })
    .map((r) => ({ kind: r.kind, id: r.id, data: r.data as KindMap[Kind] }) as Change);
  if (changes.length) commit(changes);
  return changes.length;
}

/** Deletes every record. With an account, the deletion also reaches the user's other devices. */
export async function eraseEverything() {
  if (useData.getState().space === LOCAL_SPACE) return eraseCurrentSpace();
  const changes = allRows()
    .filter((r) => r.data != null)
    .map((r) => ({ kind: r.kind, id: r.id, data: null }) as Change);
  if (changes.length) commit(changes);
  await settled();
}
