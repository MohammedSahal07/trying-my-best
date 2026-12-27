import { describe, expect, it } from 'vitest';
import { estimateCalories } from '../src/core/calories';
import * as d from '../src/core/dates';
import { computeQada, previewPast, totalOutstanding, type QadaInputs } from '../src/core/qada';
import { nextSalah, salahId, summariseSalah, PRAYER_IDS } from '../src/core/salah';
import { commitmentId, summariseCommitment } from '../src/core/streaks';
import { perBucket, scaleNutrients, sumByDay, totalNutrients } from '../src/core/totals';
import type { FoodLogRec, PrayerId, SalahStatus, WorkoutItem, WorkoutRec } from '../src/core/types';
import { rescaleLog, withEstimates, workoutMinutes, workoutTotals } from '../src/core/wellness';

/** A tiny stand-in for the app: records answers with a clock that always moves forward. */
class Book {
  clock = 1000;
  data: QadaInputs = { salah: {}, past: {}, makeups: {} };
  mark(date: string, prayer: PrayerId, status: SalahStatus) {
    const id = salahId(date, prayer);
    this.data.salah = {
      ...this.data.salah,
      [id]: nextSalah(this.data.salah[id], date, prayer, status, ++this.clock),
    };
  }
  clear(date: string, prayer: PrayerId) {
    const next = { ...this.data.salah };
    delete next[salahId(date, prayer)];
    this.data.salah = next;
  }
  past(id: string, prayers: PrayerId[], start: string, end: string) {
    const addedAt = this.data.past[id]?.addedAt ?? ++this.clock;
    this.data.past = { ...this.data.past, [id]: { prayers, start, end, addedAt } };
  }
  makeUp(prayer: PrayerId, count: number) {
    const addedAt = ++this.clock;
    this.data.makeups = {
      ...this.data.makeups,
      [`m${addedAt}`]: { prayer, count, date: '2026-01-01', addedAt },
    };
  }
  owed(prayer: PrayerId = 'fajr') {
    return computeQada(this.data)[prayer].outstanding;
  }
}

describe('dates', () => {
  it('knows leap years', () => {
    expect([2023, 2024, 2025, 2026, 2028, 1900, 2000, 2100].map(d.daysInYear)).toEqual([365, 366, 365, 365, 366, 365, 366, 365]);
    expect(d.daysBetween('2024-01-01', '2024-12-31')).toBe(366);
    expect(d.daysBetween('2026-01-01', '2026-12-31')).toBe(365);
    expect(d.isValidDate('2024-02-29')).toBe(true);
    expect(d.isValidDate('2026-02-29')).toBe(false);
  });
  it('moves across month and year ends', () => {
    expect(d.addDays('2024-02-28', 1)).toBe('2024-02-29');
    expect(d.addDays('2026-02-28', 1)).toBe('2026-03-01');
    expect(d.addDays('2026-01-01', -1)).toBe('2025-12-31');
    expect(d.addMonths('2026-01-31', 1)).toBe('2026-02-28');
    expect(d.addMonths('2026-01-15', -1)).toBe('2025-12-15');
  });
  it('is not affected by clock changes', () => {
    const days = d.eachDay('2026-03-01', '2026-11-30');
    expect(days.length).toBe(275);
    expect(new Set(days).size).toBe(275);
  });
  it('gives the right weekday and ranges', () => {
    expect(d.weekday('2026-12-27')).toBe(0);
    expect(d.weekday('1969-12-31')).toBe(3);
    expect(d.rangeFor('week', '2026-12-27', 1)).toMatchObject({ start: '2026-12-21', end: '2026-12-27' });
    expect(d.rangeFor('week', '2026-12-27', 6)).toMatchObject({ start: '2026-12-26', end: '2027-01-01' });
    expect(d.rangeFor('month', '2028-02-10')).toMatchObject({ start: '2028-02-01', end: '2028-02-29' });
    expect(d.shiftRange(d.rangeFor('year', '2026-05-05'), -1)).toMatchObject({ start: '2025-01-01', end: '2025-12-31' });
    expect(d.daysSoFar(d.rangeFor('month', '2026-12-27'), '2026-12-27')).toBe(27);
    expect(d.daysSoFar(d.rangeFor('month', '2027-01-01'), '2026-12-27')).toBe(0);
  });
  it('splits ranges into columns that cover every day exactly once', () => {
    for (const r of [
      d.rangeFor('week', '2026-12-27'),
      d.rangeFor('month', '2024-02-05'),
      d.rangeFor('year', '2024-02-05'),
      { mode: 'custom' as const, start: '2026-01-10', end: '2026-04-03' },
      { mode: 'custom' as const, start: '2020-03-10', end: '2026-04-03' },
    ]) {
      const total = d.bucketsFor(r).reduce((n, b) => n + d.daysBetween(b.start, b.end), 0);
      expect(total).toBe(d.daysBetween(r.start, r.end));
    }
  });
});

describe('daily Salah and the Qada total', () => {
  it('adds one for "Didn’t pray", only once however often it is saved', () => {
    const b = new Book();
    b.mark('2026-05-01', 'fajr', 'missed');
    b.mark('2026-05-01', 'fajr', 'missed');
    b.mark('2026-05-01', 'fajr', 'missed');
    expect(b.owed()).toBe(1);
    expect(b.owed('dhuhr')).toBe(0);
  });
  it('does not change the total for "Prayed as qada"', () => {
    const b = new Book();
    b.mark('2026-05-01', 'fajr', 'qada');
    expect(b.owed()).toBe(0);
    b.mark('2026-05-02', 'fajr', 'missed');
    b.mark('2026-05-02', 'fajr', 'qada');
    expect(b.owed()).toBe(1);
    b.makeUp('fajr', 1);
    expect(b.owed()).toBe(0);
  });
  it('reverses a mistaken "Didn’t pray" when corrected or deleted', () => {
    const b = new Book();
    b.mark('2026-05-01', 'fajr', 'missed');
    b.mark('2026-05-01', 'fajr', 'jamaah');
    expect(b.owed()).toBe(0);
    b.mark('2026-05-01', 'fajr', 'missed');
    expect(b.owed()).toBe(1);
    b.clear('2026-05-01', 'fajr');
    expect(b.owed()).toBe(0);
  });
  it('never goes below zero, and a later missed prayer still counts', () => {
    const b = new Book();
    b.mark('2026-05-01', 'fajr', 'missed');
    b.makeUp('fajr', 1);
    b.mark('2026-05-01', 'fajr', 'alone');
    expect(b.owed()).toBe(0);
    b.mark('2026-05-02', 'fajr', 'missed');
    expect(b.owed()).toBe(1);
    b.makeUp('fajr', 50);
    expect(b.owed()).toBe(0);
  });
  it('keeps the five prayers separate', () => {
    const b = new Book();
    PRAYER_IDS.forEach((p) => b.mark('2026-05-01', p, 'missed'));
    b.mark('2026-05-02', 'isha', 'missed');
    b.makeUp('asr', 1);
    const t = computeQada(b.data);
    expect(PRAYER_IDS.map((p) => t[p].outstanding)).toEqual([1, 1, 0, 1, 2]);
    expect(totalOutstanding(t)).toBe(5);
  });
});

describe('past missed-prayer calculator', () => {
  it('counts 365 for 2026 and 366 for a leap year', () => {
    const none = { salah: {}, past: {} };
    const year = (y: number, prayers: PrayerId[]) =>
      previewPast({ prayers, start: `${y}-01-01`, end: `${y}-12-31` }, none).totalToAdd;
    expect(year(2026, ['fajr'])).toBe(365);
    expect(year(2024, ['fajr'])).toBe(366);
    expect(year(2026, PRAYER_IDS)).toBe(365 * 5);
    expect(year(2024, PRAYER_IDS)).toBe(366 * 5);
  });
  it('never counts the same prayer and day twice', () => {
    const b = new Book();
    b.mark('2025-01-10', 'fajr', 'missed');
    b.past('a', ['fajr'], '2025-01-01', '2025-01-31');
    expect(b.owed()).toBe(31);
    b.past('b', ['fajr', 'isha'], '2025-01-15', '2025-02-14');
    expect(b.owed()).toBe(45);
    expect(b.owed('isha')).toBe(31);
    b.mark('2025-01-20', 'fajr', 'missed');
    expect(b.owed()).toBe(45);
    const again = previewPast({ prayers: ['fajr'], start: '2025-01-01', end: '2025-02-14' }, b.data);
    expect(again.totalToAdd).toBe(0);
  });
  it('previews exactly what is then added', () => {
    const b = new Book();
    b.mark('2025-03-02', 'asr', 'missed');
    b.mark('2025-03-03', 'asr', 'alone');
    b.mark('2025-03-04', 'asr', 'qada');
    const entry = { prayers: ['asr'] as PrayerId[], start: '2025-03-01', end: '2025-03-10' };
    const before = b.owed('asr');
    const p = previewPast(entry, b.data);
    expect(p.rows[0]).toMatchObject({ days: 10, alreadyCounted: 1, recordedPrayed: 2, toAdd: 7 });
    b.past('x', entry.prayers, entry.start, entry.end);
    expect(b.owed('asr') - before).toBe(7);
  });
  it('lets entries be corrected and removed', () => {
    const b = new Book();
    b.past('a', ['fajr'], '2025-01-01', '2025-12-31');
    b.makeUp('fajr', 5);
    expect(b.owed()).toBe(360);
    b.past('a', ['fajr'], '2025-01-01', '2025-01-31');
    expect(b.owed()).toBe(26);
    const edit = previewPast({ prayers: ['fajr'], start: '2025-01-01', end: '2025-02-28' }, b.data, { ignoreId: 'a' });
    expect(edit.totalToAdd).toBe(59);
    b.data.past = {};
    expect(b.owed()).toBe(0);
  });
  it('treats a later on-time record inside a past entry as a correction', () => {
    const b = new Book();
    b.past('a', ['fajr'], '2025-01-01', '2025-01-10');
    b.mark('2025-01-05', 'fajr', 'alone');
    expect(b.owed()).toBe(9);
    b.mark('2025-01-05', 'fajr', 'qada');
    expect(b.owed()).toBe(10);
  });
  it('points out days that have not happened yet', () => {
    const p = previewPast(
      { prayers: ['fajr'], start: '2026-01-01', end: '2026-12-31' },
      { salah: {}, past: {} },
      { now: '2026-12-27' }
    );
    expect(p.futureDays).toBe(4);
    expect(p.totalToAdd).toBe(365);
    expect(
      previewPast({ prayers: ['fajr'], start: '2026-01-01', end: '2026-12-27' }, { salah: {}, past: {} }, { now: '2026-12-27' })
        .futureDays
    ).toBe(0);
    expect(
      previewPast({ prayers: ['fajr'], start: '2027-01-01', end: '2027-01-10' }, { salah: {}, past: {} }, { now: '2026-12-27' })
        .futureDays
    ).toBe(10);
  });
  it('stays fast for decades of missed prayers', () => {
    const b = new Book();
    b.past('a', PRAYER_IDS, '1980-01-01', '2025-12-31');
    const t0 = performance.now();
    expect(totalOutstanding(computeQada(b.data))).toBe(d.daysBetween('1980-01-01', '2025-12-31') * 5);
    expect(performance.now() - t0).toBeLessThan(400);
  });
});

describe('summaries', () => {
  it('separates "not recorded" from "didn’t pray"', () => {
    const b = new Book();
    PRAYER_IDS.forEach((p) => b.mark('2026-05-01', p, 'jamaah'));
    PRAYER_IDS.forEach((p) => b.mark('2026-05-02', p, p === 'isha' ? 'qada' : 'alone'));
    b.mark('2026-05-03', 'fajr', 'missed');
    const s = summariseSalah(b.data.salah, { start: '2026-05-01', end: '2026-05-31' }, '2026-05-04');
    expect(s).toMatchObject({ days: 4, fullDays: 2, fullDaysWithQada: 1, recordedDays: 3 });
    expect(s.counts).toEqual({ alone: 4, jamaah: 5, qada: 1, missed: 1, none: 9 });
    expect(s.byPrayer.fajr).toEqual({ alone: 1, jamaah: 1, qada: 0, missed: 1, none: 1 });
  });
  it('counts commitment days and runs from saved entries only', () => {
    const t = Object.fromEntries(
      [
        ['2026-05-01', true],
        ['2026-05-02', false],
        ['2026-05-04', true],
        ['2026-05-05', true],
      ].map(([date, kept]) => [
        commitmentId('songs', date as string),
        { key: 'songs' as const, date: date as string, kept: kept as boolean },
      ])
    );
    const s = summariseCommitment(t, 'songs', { start: '2026-05-01', end: '2026-05-31' }, '2026-05-06');
    expect(s).toEqual({ days: 6, kept: 3, notKept: 1, notRecorded: 2, current: 2, totalKept: 3 });
    expect(summariseCommitment(t, 'movies', { start: '2026-05-01', end: '2026-05-31' }, '2026-05-06').kept).toBe(0);
  });
  it('keeps empty days as null in charts', () => {
    const items = [
      { date: '2026-05-01', minutes: 10 },
      { date: '2026-05-01', minutes: 5 },
      { date: '2026-05-03', minutes: 0 },
    ];
    const range = { mode: 'custom' as const, start: '2026-05-01', end: '2026-05-03' };
    expect(perBucket(items, (i) => i.minutes, d.bucketsFor(range))).toEqual([15, null, 0]);
    expect(sumByDay(items, (i) => i.minutes, range, '2026-05-03')).toEqual({ total: 15, daysRecorded: 2, days: 3 });
  });
  it('does not turn missing nutrition facts into zero', () => {
    const base = { kcal: 100, protein: null, carbs: 10, fat: 1, fibre: null, sugar: null, salt: 0 };
    const t = totalNutrients([scaleNutrients(base, 2), { ...base, protein: 4 }]);
    expect(t.kcal).toEqual({ total: 300, known: 2, entries: 2 });
    expect(t.protein).toEqual({ total: 4, known: 1, entries: 2 });
    expect(t.sugar).toEqual({ total: null, known: 0, entries: 2 });
    expect(t.salt.total).toBe(0);
  });
});

describe('calorie estimates', () => {
  it('needs weight, time and a known activity', () => {
    const met = { moderate: 5 };
    expect(estimateCalories({ group: 'strength', met, minutes: 60, weightKg: 70 })).toBe(350);
    expect(estimateCalories({ group: 'strength', met, minutes: 60 })).toBeNull();
    expect(estimateCalories({ group: 'strength', met, weightKg: 70 })).toBeNull();
    expect(estimateCalories({ group: 'sports', minutes: 30, weightKg: 70 })).toBeNull();
  });
  it('uses pace for walking and running, and ignores impossible paces', () => {
    const run = estimateCalories({ group: 'running', met: { moderate: 9.8 }, distanceKm: 10, minutes: 60, weightKg: 70 });
    expect(run).toBeGreaterThan(700);
    expect(run).toBeLessThan(780);
    expect(estimateCalories({ group: 'running', met: { moderate: 9 }, distanceKm: 100, minutes: 60, weightKg: 100 })).toBe(900);
  });
});

describe('workouts and food', () => {
  const item = (o: Partial<WorkoutItem>): WorkoutItem => ({
    exerciseId: 'x',
    name: 'X',
    group: 'strength',
    art: 'dumbbell',
    ...o,
  });
  const rec = (o: Partial<WorkoutRec>): WorkoutRec => ({ date: '2026-03-01', items: [], addedAt: 1, ...o });

  it('adds up workouts and keeps "nothing entered" apart from zero', () => {
    const t = workoutTotals([
      rec({ items: [item({ group: 'walking', minutes: 30, distanceKm: 2.5 }), item({ sets: [{ reps: 10 }, { reps: 8 }, {}] })] }),
      rec({ items: [item({ group: 'running', distanceKm: 5 })] }),
      rec({ date: '2026-03-02', minutes: 45, items: [item({ minutes: 20 })] }),
    ]);
    expect(t).toMatchObject({ sessions: 3, days: 2, exercises: 4 });
    expect(t.minutes).toEqual({ total: 75, entries: 2 });
    expect(t.sets.total).toBe(3);
    expect(t.reps.total).toBe(18);
    expect(t.walkingKm.total).toBe(2.5);
    expect(t.runningKm.total).toBe(5);
    expect(t.kcal.total).toBeNull();
    expect(workoutMinutes(rec({ items: [item({})] }))).toBeNull();
  });

  it('shares the remaining time between exercises without their own time', () => {
    const met = { moderate: 5 };
    const [a, b, c] = withEstimates({ minutes: 60, items: [item({ met, minutes: 20 }), item({ met }), item({ met })] }, 60);
    expect([a.kcalEstimate, b.kcalEstimate, c.kcalEstimate]).toEqual([100, 100, 100]);
    expect(b.minutes).toBeUndefined();
  });

  it('gives no estimate without weight, time or a MET value', () => {
    expect(withEstimates({ minutes: 60, items: [item({ met: { moderate: 5 } })] }, undefined)[0].kcalEstimate).toBeUndefined();
    expect(withEstimates({ items: [item({ met: { moderate: 5 } })] }, 70)[0].kcalEstimate).toBeUndefined();
    expect(withEstimates({ minutes: 60, items: [item({ kcalEstimate: 999 })] }, 70)[0].kcalEstimate).toBeUndefined();
  });

  it('changes the amount of a saved food and leaves unknown values unknown', () => {
    const entry = {
      quantity: 2,
      grams: 200,
      totals: { kcal: 100, protein: null, carbs: 20, fat: 1, fibre: null, sugar: null, salt: 0 },
    } as FoodLogRec;
    expect(rescaleLog(entry, 3)).toEqual({
      quantity: 3,
      grams: 300,
      totals: { kcal: 150, protein: null, carbs: 30, fat: 1.5, fibre: null, sugar: null, salt: 0 },
    });
  });
});
