import { estimateCalories } from './calories';
import type { FoodLogRec, Meal, Nutrients, WorkoutItem, WorkoutRec } from './types';

/** `total` is null when no entry has this value. The app then says "Not recorded", never 0. */
export type Known = { total: number | null; entries: number };

const add = (values: (number | undefined | null)[]): Known => {
  const known = values.filter((v): v is number => v != null);
  return { total: known.length ? known.reduce((a, b) => a + b, 0) : null, entries: known.length };
};

export const itemSets = (i: WorkoutItem) => i.sets?.length;
export const itemReps = (i: WorkoutItem) => {
  const reps = i.sets?.map((s) => s.reps).filter((r): r is number => r != null);
  return reps?.length ? reps.reduce((a, b) => a + b, 0) : undefined;
};

const itemMinutes = (w: Pick<WorkoutRec, 'items'>) => add(w.items.map((i) => i.minutes)).total;
/** Time for a whole workout. null when no time was entered at all. */
export const workoutMinutes = (w: Pick<WorkoutRec, 'items' | 'minutes'>): number | null => w.minutes ?? itemMinutes(w);
/** Estimated calories for a whole workout, or null when nothing could be estimated. */
export const workoutKcal = (w: Pick<WorkoutRec, 'items'>): number | null => add(w.items.map((i) => i.kcalEstimate)).total;

/**
 * Adds calorie estimates to the exercises of a workout. Exercises without their own time share what
 * is left of the total time equally. Without time, body weight or a MET value there is no estimate.
 */
export function withEstimates(w: Pick<WorkoutRec, 'items' | 'minutes'>, weightKg: number | undefined): WorkoutItem[] {
  const open = w.items.filter((i) => !i.minutes).length;
  const left = Math.max(0, (w.minutes ?? 0) - (itemMinutes(w) ?? 0));
  return w.items.map(({ kcalEstimate: _old, ...i }) => {
    const kcal = estimateCalories({ ...i, minutes: i.minutes || (open ? left / open : 0), weightKg });
    return kcal ? { ...i, kcalEstimate: kcal } : i;
  });
}

export type WorkoutTotals = {
  sessions: number;
  days: number;
  exercises: number;
  minutes: Known;
  sets: Known;
  reps: Known;
  walkingKm: Known;
  runningKm: Known;
  kcal: Known;
};

export function workoutTotals(list: WorkoutRec[]): WorkoutTotals {
  const items = list.flatMap((w) => w.items);
  const km = (group: string) => add(items.filter((i) => i.group === group).map((i) => i.distanceKm));
  return {
    sessions: list.length,
    days: new Set(list.map((w) => w.date)).size,
    exercises: items.length,
    minutes: add(list.map(workoutMinutes)),
    sets: add(items.map(itemSets)),
    reps: add(items.map(itemReps)),
    walkingKm: km('walking'),
    runningKm: km('running'),
    kcal: add(items.map((i) => i.kcalEstimate)),
  };
}

export const MEALS: { id: Meal; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snacks' },
  { id: 'drink', label: 'Drinks' },
];

/** A sensible first choice for the meal, from the time of day. The user can always change it. */
export const mealForHour = (hour: number): Meal =>
  hour < 11 ? 'breakfast' : hour < 16 ? 'lunch' : hour < 18 ? 'snack' : 'dinner';

/** Changes the amount of a saved food. Totals grow or shrink with it, and unknown values stay unknown. */
export function rescaleLog(entry: FoodLogRec, quantity: number): Pick<FoodLogRec, 'quantity' | 'grams' | 'totals'> {
  const factor = quantity / entry.quantity;
  const scale = (v: number | null) => (v == null ? null : Math.round(v * factor * 100) / 100);
  return {
    quantity,
    grams: scale(entry.grams),
    totals: Object.fromEntries(Object.entries(entry.totals).map(([k, v]) => [k, scale(v)])) as Nutrients,
  };
}
