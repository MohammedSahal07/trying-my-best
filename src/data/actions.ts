import { useMemo } from 'react';
import { computeQada, type QadaTotals } from '@/core/qada';
import { nextSalah, PRAYER_IDS, salahId, statusLabel } from '@/core/salah';
import { commitmentId } from '@/core/streaks';
import type {
  CommitmentKey,
  CustomExerciseRec,
  CustomFoodRec,
  DateStr,
  FoodLogRec,
  PrayerId,
  ProfileRec,
  QadaLogType,
  QuranRec,
  SalahStatus,
  TallyType,
  WorkoutRec,
} from '@/core/types';
import { newId } from './id';
import { commit, getTable, useData, useTable, type Change } from './store';

/* ---------- Qada ---------- */

export function useQada(): QadaTotals {
  const salah = useTable('salah');
  const past = useTable('qadaPast');
  const makeups = useTable('qadaMakeup');
  return useMemo(() => computeQada({ salah, past, makeups }), [salah, past, makeups]);
}

const currentQada = () =>
  computeQada({
    salah: getTable('salah'),
    past: getTable('qadaPast'),
    makeups: getTable('qadaMakeup'),
  });

export type QadaResult = { undo: () => void; delta: Record<PrayerId, number>; change: number };

/**
 * Saves changes that may affect the Qada total and writes one history line per prayer whose total
 * really moved. The history therefore always matches what the user sees.
 */
function commitWithHistory(
  changes: Change[],
  type: QadaLogType,
  date: DateStr,
  detail?: string,
  logId: (prayer: PrayerId) => string = () => newId('qadaLog')
): QadaResult {
  const before = currentQada();
  const undoMain = commit(changes);
  const after = currentQada();
  const delta = Object.fromEntries(PRAYER_IDS.map((p) => [p, after[p].outstanding - before[p].outstanding])) as Record<
    PrayerId,
    number
  >;
  const at = Date.now();
  const undoLog = commit(
    PRAYER_IDS.filter((p) => delta[p] !== 0).map((prayer) => ({
      kind: 'qadaLog' as const,
      id: logId(prayer),
      data: { type, prayer, delta: delta[prayer], date, detail, at },
    }))
  );
  return {
    delta,
    change: PRAYER_IDS.reduce((n, p) => n + delta[p], 0),
    undo: () => {
      undoMain();
      undoLog();
    },
  };
}

/**
 * History lines about a daily record are numbered per day and prayer. When two devices record the same
 * answer while offline, both make the same line, so the history shows it once, like the total.
 */
const dailyLogId = (date: DateStr) => (prayer: PrayerId) => {
  const logs = getTable('qadaLog');
  let n = 0;
  while (logs[`daily:${date}:${prayer}:${n}`]) n++;
  return `daily:${date}:${prayer}:${n}`;
};

export function saveSalah(date: DateStr, prayer: PrayerId, status: SalahStatus): QadaResult {
  const id = salahId(date, prayer);
  const previous = getTable('salah')[id];
  const data = nextSalah(previous, date, prayer, status, Date.now());
  return commitWithHistory(
    [{ kind: 'salah', id, data }],
    status === 'missed' ? 'missed' : 'correction',
    date,
    status === 'missed' ? undefined : `${statusLabel(previous?.status)} changed to ${statusLabel(status)}`,
    dailyLogId(date)
  );
}

export function clearSalah(date: DateStr, prayer: PrayerId): QadaResult {
  return commitWithHistory(
    [{ kind: 'salah', id: salahId(date, prayer), data: null }],
    'correction',
    date,
    'Daily record deleted',
    dailyLogId(date)
  );
}

/** For a day changed from "Didn't pray" to "Prayed as qada" when the first answer was a mistake. */
export function removeMistakenMiss(date: DateStr, prayer: PrayerId): QadaResult {
  const id = salahId(date, prayer);
  const rec = getTable('salah')[id];
  if (!rec) return { undo: () => undefined, delta: {} as Record<PrayerId, number>, change: 0 };
  return commitWithHistory(
    [{ kind: 'salah', id, data: { ...rec, missedAt: undefined } }],
    'correction',
    date,
    '“Didn’t pray” was a mistake',
    dailyLogId(date)
  );
}

export function savePast(entry: { prayers: PrayerId[]; start: DateStr; end: DateStr }, existingId?: string): QadaResult {
  const old = existingId ? getTable('qadaPast')[existingId] : undefined;
  return commitWithHistory(
    [
      {
        kind: 'qadaPast',
        id: existingId ?? newId('qadaPast'),
        data: { ...entry, addedAt: old?.addedAt ?? Date.now() },
      },
    ],
    old ? 'correction' : 'past',
    entry.start,
    old ? 'Past entry changed' : `${entry.start}/${entry.end}`
  );
}

export function deletePast(id: string): QadaResult {
  const old = getTable('qadaPast')[id];
  return commitWithHistory([{ kind: 'qadaPast', id, data: null }], 'correction', old?.start ?? '', 'Past entry deleted');
}

export function saveMakeup(entry: { prayer: PrayerId; count: number; date: DateStr }, existingId?: string): QadaResult {
  const old = existingId ? getTable('qadaMakeup')[existingId] : undefined;
  return commitWithHistory(
    [
      {
        kind: 'qadaMakeup',
        id: existingId ?? newId('qadaMakeup'),
        data: { ...entry, addedAt: old?.addedAt ?? Date.now() },
      },
    ],
    old ? 'makeup-change' : 'makeup',
    entry.date,
    old ? 'Make-up entry changed' : undefined
  );
}

export function deleteMakeup(id: string): QadaResult {
  const old = getTable('qadaMakeup')[id];
  return commitWithHistory([{ kind: 'qadaMakeup', id, data: null }], 'makeup-change', old?.date ?? '', 'Make-up entry deleted');
}

/* ---------- Qur'an ---------- */

export function saveQuran(entry: Omit<QuranRec, 'addedAt'>, existingId?: string) {
  const old = existingId ? getTable('quran')[existingId] : undefined;
  return commit([
    {
      kind: 'quran',
      id: existingId ?? newId('quran'),
      data: { ...entry, addedAt: old?.addedAt ?? Date.now() },
    },
  ]);
}

/* ---------- Dhikr and Du'a ---------- */

export const tallyCountId = (itemId: string, date: DateStr) => `count:${itemId}:${date}`;

export function saveTallyItem(type: TallyType, name: string, text?: string, existingId?: string) {
  const old = existingId ? getTable('tallyItem')[existingId] : undefined;
  const id = existingId ?? newId(type);
  commit([
    {
      kind: 'tallyItem',
      id,
      data: { type, name, text: text || undefined, addedAt: old?.addedAt ?? Date.now() },
    },
  ]);
  return id;
}

/** A count of null deletes the day's record. */
export function setTallyCount(type: TallyType, itemId: string, date: DateStr, count: number | null) {
  return commit([
    {
      kind: 'tallyCount',
      id: tallyCountId(itemId, date),
      data: count == null ? null : { type, itemId, date, count },
    },
  ]);
}

export function addToTally(type: TallyType, itemId: string, date: DateStr, by: number) {
  const now = getTable('tallyCount')[tallyCountId(itemId, date)]?.count ?? 0;
  return setTallyCount(type, itemId, date, Math.max(0, now + by));
}

/** Deletes the item and every count saved for it. */
export function deleteTallyItem(itemId: string) {
  const counts = Object.entries(getTable('tallyCount')).filter(([, c]) => c.itemId === itemId);
  return commit([
    { kind: 'tallyItem', id: itemId, data: null },
    ...counts.map(([id]) => ({ kind: 'tallyCount' as const, id, data: null })),
  ]);
}

/* ---------- Personal Commitments ---------- */

export const saveCommitment = (key: CommitmentKey, date: DateStr, kept: boolean | null) =>
  commit([
    {
      kind: 'commitment',
      id: commitmentId(key, date),
      data: kept == null ? null : { key, date, kept },
    },
  ]);

/* ---------- Wellness ---------- */

export function saveWorkout(entry: Omit<WorkoutRec, 'addedAt'>, existingId?: string) {
  const old = existingId ? getTable('workout')[existingId] : undefined;
  return commit([
    {
      kind: 'workout',
      id: existingId ?? newId('workout'),
      data: { ...entry, addedAt: old?.addedAt ?? Date.now() },
    },
  ]);
}

export function saveCustomExercise(entry: Omit<CustomExerciseRec, 'addedAt'>, existingId?: string) {
  const old = existingId ? getTable('customExercise')[existingId] : undefined;
  const id = existingId ?? newId('exercise');
  commit([{ kind: 'customExercise', id, data: { ...entry, addedAt: old?.addedAt ?? Date.now() } }]);
  return id;
}

export function saveCustomFood(entry: Omit<CustomFoodRec, 'addedAt'>, existingId?: string) {
  const old = existingId ? getTable('customFood')[existingId] : undefined;
  const id = existingId ?? newId('food');
  commit([{ kind: 'customFood', id, data: { ...entry, addedAt: old?.addedAt ?? Date.now() } }]);
  return id;
}

export function saveFoodLog(entry: Omit<FoodLogRec, 'addedAt'>, existingId?: string) {
  const old = existingId ? getTable('foodLog')[existingId] : undefined;
  return commit([
    {
      kind: 'foodLog',
      id: existingId ?? newId('foodLog'),
      data: { ...entry, addedAt: old?.addedAt ?? Date.now() },
    },
  ]);
}

export const removeRecord = (kind: Change['kind'], id: string) => commit([{ kind, id, data: null } as Change]);

/* ---------- Profile ---------- */

const PROFILE_ID = 'profile';
export const useProfile = (): ProfileRec => useTable('profile')[PROFILE_ID] ?? EMPTY_PROFILE;
const EMPTY_PROFILE: ProfileRec = {};
export const useWeekStart = () => useProfile().weekStart ?? 1;
export const saveProfile = (patch: Partial<ProfileRec>) =>
  commit([
    {
      kind: 'profile',
      id: PROFILE_ID,
      data: { ...useData.getState().tables.profile[PROFILE_ID], ...patch },
    },
  ]);
