import { useMemo } from 'react';
import { daysSoFar, type Range } from '@/core/dates';
import { summariseSalah } from '@/core/salah';
import { summariseCommitment } from '@/core/streaks';
import { sumByDay } from '@/core/totals';
import type { TallyType } from '@/core/types';
import { useTable } from '@/data/store';

export function useSalahSummary(range: Range) {
  const table = useTable('salah');
  return useMemo(() => summariseSalah(table, range), [table, range]);
}

/** Entries with their ids, newest first. */
export function useQuranEntries(type: 'read' | 'listen') {
  const table = useTable('quran');
  return useMemo(
    () =>
      Object.entries(table)
        .filter(([, r]) => r.type === type)
        .map(([id, r]) => ({ id, ...r }))
        .sort((a, b) => (a.date === b.date ? b.addedAt - a.addedAt : a.date < b.date ? 1 : -1)),
    [table, type]
  );
}

export function useQuranSummary(type: 'read' | 'listen', range: Range) {
  const entries = useQuranEntries(type);
  return useMemo(() => sumByDay(entries, (e) => e.minutes, range), [entries, range]);
}

export function useTallyItems(type: TallyType) {
  const table = useTable('tallyItem');
  return useMemo(
    () =>
      Object.entries(table)
        .filter(([, r]) => r.type === type)
        .map(([id, r]) => ({ id, ...r }))
        .sort((a, b) => a.addedAt - b.addedAt),
    [table, type]
  );
}

/** Daily counts for all items of a type, or for one item. */
export function useTallyCounts(type: TallyType, itemId?: string) {
  const table = useTable('tallyCount');
  return useMemo(
    () =>
      Object.entries(table)
        .filter(([, r]) => r.type === type && (!itemId || r.itemId === itemId))
        .map(([id, r]) => ({ id, ...r })),
    [table, type, itemId]
  );
}

export function useTallySummary(type: TallyType, range: Range) {
  const counts = useTallyCounts(type);
  return useMemo(() => sumByDay(counts, (c) => c.count, range), [counts, range]);
}

export function useCommitments(range: Range) {
  const table = useTable('commitment');
  return useMemo(
    () => ({
      movies: summariseCommitment(table, 'movies', range),
      songs: summariseCommitment(table, 'songs', range),
      days: daysSoFar(range),
    }),
    [table, range]
  );
}
