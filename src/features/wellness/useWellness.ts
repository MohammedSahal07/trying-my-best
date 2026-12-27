import { useMemo } from 'react';
import type { Range } from '@/core/dates';
import type { FoodLogRec, WorkoutRec } from '@/core/types';
import { inRange, totalNutrients } from '@/core/totals';
import { workoutTotals } from '@/core/wellness';
import { useTable } from '@/data/store';

export type Workout = WorkoutRec & { id: string };
export type FoodEntry = FoodLogRec & { id: string };

const newestFirst = <T extends { date: string; addedAt: number }>(a: T, b: T) =>
  a.date === b.date ? b.addedAt - a.addedAt : a.date < b.date ? 1 : -1;

export function useWorkouts(): Workout[] {
  const table = useTable('workout');
  return useMemo(
    () =>
      Object.entries(table)
        .map(([id, r]) => ({ id, ...r }))
        .sort(newestFirst),
    [table]
  );
}

export function useFoodLog(): FoodEntry[] {
  const table = useTable('foodLog');
  return useMemo(
    () =>
      Object.entries(table)
        .map(([id, r]) => ({ id, ...r }))
        .sort(newestFirst),
    [table]
  );
}

export function useWorkoutsIn(range: Range) {
  const all = useWorkouts();
  return useMemo(() => {
    const items = inRange(all, range);
    return { items, totals: workoutTotals(items) };
  }, [all, range]);
}

export function useFoodIn(range: Range) {
  const all = useFoodLog();
  return useMemo(() => {
    const items = inRange(all, range);
    return { items, days: new Set(items.map((i) => i.date)).size, totals: totalNutrients(items.map((i) => i.totals)) };
  }, [all, range]);
}
