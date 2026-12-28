import { create } from 'zustand';
import { KINDS, type Kind, type KindMap, type StoredRec, type Table, type Tables } from '@/core/types';
import { clearDraft } from './draft';
import { kv } from './kv';
import { storage } from './storage';
import { announce, listen } from './tabs';

/*
 * The one place records are read from and written to.
 * - `useData` holds every live record in memory, so screens are instant and work offline.
 * - Every change is saved on the device straight away and marked "dirty" until it has been synced.
 */

const SPACE_KEY = 'tmb.space';
export const LOCAL_SPACE = 'local';

type State = {
  status: 'loading' | 'ready' | 'error';
  space: string;
  tables: Tables;
  persistent: boolean;
  /** Shown to the user when the device could not save. */
  saveError: string | null;
  pending: number;
};

const emptyTables = (): Tables => Object.fromEntries(KINDS.map((k) => [k, {}])) as Tables;

export const useData = create<State>(() => ({
  status: 'loading',
  space: LOCAL_SPACE,
  tables: emptyTables(),
  persistent: true,
  saveError: null,
  pending: 0,
}));

/** Everything in the current space, including deleted rows that still have to reach other devices. */
let rows = new Map<string, StoredRec>();
let onChange: () => void = () => undefined;
export const setChangeListener = (fn: () => void) => (onChange = fn);

const countDirty = () => {
  let n = 0;
  for (const r of rows.values()) if (r.dirty) n++;
  return n;
};

function buildTables(source: Iterable<StoredRec>): Tables {
  const tables = emptyTables();
  for (const r of source) {
    if (r.data != null && tables[r.kind]) (tables[r.kind] as Table<Kind>)[r.id] = r.data;
  }
  return tables;
}

/** Puts rows into memory and updates only the tables that changed. */
function apply(recs: StoredRec[]) {
  if (!recs.length) return;
  const tables = { ...useData.getState().tables };
  const copied = new Set<Kind>();
  for (const r of recs) {
    rows.set(r.id, r);
    if (!tables[r.kind]) continue;
    if (!copied.has(r.kind)) {
      (tables as Record<Kind, Table<Kind>>)[r.kind] = { ...tables[r.kind] };
      copied.add(r.kind);
    }
    const table = tables[r.kind] as Table<Kind>;
    if (r.data == null) delete table[r.id];
    else table[r.id] = r.data;
  }
  useData.setState({ tables, pending: countDirty() });
}

let queue: Promise<unknown> = Promise.resolve();
function persist(space: string, recs: StoredRec[]) {
  // Browsers keep the order themselves, so a save starts at once instead of waiting for the one before it.
  const job = storage.keepsOrder ? storage.save(space, recs) : queue.then(() => storage.save(space, recs));
  queue = Promise.all([queue, job]).then(
    () => {
      if (useData.getState().saveError) useData.setState({ saveError: null });
    },
    () =>
      useData.setState({
        saveError: 'This device could not save your last change. Check that it has free storage space, then try again.',
      })
  );
  return queue;
}
/** Waits until every change so far has been written to the device. */
export const settled = () => queue;

export async function openSpace(space: string) {
  // When moving between spaces the old screen stays until the new records are ready, so nothing flashes.
  if (useData.getState().status !== 'ready') useData.setState({ status: 'loading' });
  try {
    await queue;
    const loaded = await storage.load(space);
    rows = new Map(loaded.map((r) => [r.id, r]));
    kv.set(SPACE_KEY, space);
    useData.setState({
      status: 'ready',
      space,
      tables: buildTables(rows.values()),
      persistent: storage.persistent,
      pending: countDirty(),
    });
  } catch {
    useData.setState({ status: 'error' });
  }
}

export const startStore = () => {
  listen(({ space, recs }) => {
    if (space === useData.getState().space) apply(recs);
  });
  return openSpace(kv.get(SPACE_KEY) ?? LOCAL_SPACE);
};

/* ---------- Writing ---------- */

export type Change = { [K in Kind]: { kind: K; id: string; data: KindMap[K] | null } }[Kind];

/** Saves a group of changes together. Returns a function that puts everything back as it was. */
export function commit(changes: Change[]): () => void {
  const before = changes.map((c) => ({ ...c, data: rows.get(c.id)?.data ?? null }) as Change);
  write(changes);
  return () => write(before);
}

function write(changes: Change[]) {
  const { space } = useData.getState();
  const recs = changes.map((c): StoredRec => ({
    id: c.id,
    kind: c.kind,
    data: c.data,
    // Always later than the version being replaced, even if this device's clock is behind.
    updatedAt: Math.max(Date.now(), (rows.get(c.id)?.updatedAt ?? 0) + 1),
    dirty: true,
  }));
  apply(recs);
  void persist(space, recs);
  announce({ space, recs });
  onChange();
}

/* ---------- Used by sync, accounts and backups ---------- */

export const dirtyRows = () => [...rows.values()].filter((r) => r.dirty);
export const allRows = () => [...rows.values()];

/** Marks rows as uploaded, unless they changed again while the upload was running. */
export function markClean(sent: StoredRec[]) {
  const clean = sent.filter((s) => rows.get(s.id)?.updatedAt === s.updatedAt).map((s) => ({ ...s, dirty: false }));
  apply(clean);
  return persist(useData.getState().space, clean);
}

/** Takes rows from another device or a backup. The most recent edit of a record wins. */
export async function mergeRows(incoming: StoredRec[]) {
  const newer = incoming.filter((r) => {
    const mine = rows.get(r.id);
    return !mine || r.updatedAt > mine.updatedAt;
  });
  const { space } = useData.getState();
  apply(newer);
  announce({ space, recs: newer });
  await persist(space, newer);
  return newer.length;
}

/** After signing in: opens the account's space and moves this device's records into it. */
export async function adoptAccount(userId: string) {
  if (useData.getState().space === userId) return;
  await queue;
  const mine = await storage.load(LOCAL_SPACE);
  await openSpace(userId);
  if (mine.length) {
    await mergeRows(mine.map((r) => ({ ...r, dirty: true })));
    await storage.clear(LOCAL_SPACE);
  }
}

/** Removes the current space from this device and goes back to the no-account space. */
export async function leaveAccount() {
  const { space } = useData.getState();
  await queue;
  clearDraft();
  if (space !== LOCAL_SPACE) await storage.clear(space);
  await openSpace(LOCAL_SPACE);
}

export async function eraseCurrentSpace() {
  const { space } = useData.getState();
  await queue;
  clearDraft();
  await storage.clear(space);
  await openSpace(space);
}

/* ---------- Reading ---------- */

export const useTable = <K extends Kind>(kind: K): Table<K> => useData((s) => s.tables[kind]) as Table<K>;
export const getTable = <K extends Kind>(kind: K): Table<K> => useData.getState().tables[kind] as Table<K>;
