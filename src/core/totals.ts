import { daysSoFar, today, type Bucket, type Range } from './dates';
import type { DateStr, Nutrients } from './types';

/** Entries that fall inside a range. */
export const inRange = <T extends { date: DateStr }>(items: T[], r: Pick<Range, 'start' | 'end'>): T[] =>
  items.filter((i) => i.date >= r.start && i.date <= r.end);

export type DaySum = { total: number; daysRecorded: number; days: number };

/** Adds up a number per entry, and counts how many different days have an entry. */
export function sumByDay<T extends { date: DateStr }>(
  items: T[],
  value: (item: T) => number,
  range: Range,
  now: DateStr = today()
): DaySum {
  const within = inRange(items, range);
  return {
    total: within.reduce((sum, i) => sum + value(i), 0),
    daysRecorded: new Set(within.map((i) => i.date)).size,
    days: daysSoFar(range, now),
  };
}

/** One value per chart column. null means there is no entry in that column, which is not the same as 0. */
export function perBucket<T extends { date: DateStr }>(
  items: T[],
  value: (item: T) => number,
  buckets: Bucket[]
): (number | null)[] {
  return buckets.map((b) => {
    let total: number | null = null;
    for (const i of items) {
      if (i.date >= b.start && i.date <= b.end) total = (total ?? 0) + value(i);
    }
    return total;
  });
}

export const groupByDate = <T extends { date: DateStr }>(items: T[]): [DateStr, T[]][] => {
  const map = new Map<DateStr, T[]>();
  for (const i of items) {
    const list = map.get(i.date);
    if (list) list.push(i);
    else map.set(i.date, [i]);
  }
  return [...map].sort((a, b) => (a[0] < b[0] ? 1 : -1));
};

/* ---------- Nutrition ---------- */

export const NUTRIENTS: { key: keyof Nutrients; label: string; unit: string }[] = [
  { key: 'kcal', label: 'Calories', unit: 'kcal' },
  { key: 'protein', label: 'Protein', unit: 'g' },
  { key: 'carbs', label: 'Carbohydrate', unit: 'g' },
  { key: 'fat', label: 'Fat', unit: 'g' },
  { key: 'fibre', label: 'Fibre', unit: 'g' },
  { key: 'sugar', label: 'Sugars', unit: 'g' },
  { key: 'salt', label: 'Salt', unit: 'g' },
];

export const EMPTY_NUTRIENTS: Nutrients = {
  kcal: null,
  protein: null,
  carbs: null,
  fat: null,
  fibre: null,
  sugar: null,
  salt: null,
};

export function scaleNutrients(n: Nutrients, factor: number): Nutrients {
  const out = { ...EMPTY_NUTRIENTS };
  for (const { key } of NUTRIENTS) {
    const v = n[key];
    out[key] = v == null ? null : Math.round(v * factor * 100) / 100;
  }
  return out;
}

export type NutrientTotal = { total: number | null; known: number; entries: number };

/** Totals that remember how many entries had a value, so gaps are never shown as zero. */
export function totalNutrients(list: Nutrients[]): Record<keyof Nutrients, NutrientTotal> {
  const out = {} as Record<keyof Nutrients, NutrientTotal>;
  for (const { key } of NUTRIENTS) {
    const known = list.map((n) => n[key]).filter((v): v is number => v != null);
    out[key] = {
      total: known.length ? known.reduce((a, b) => a + b, 0) : null,
      known: known.length,
      entries: list.length,
    };
  }
  return out;
}
