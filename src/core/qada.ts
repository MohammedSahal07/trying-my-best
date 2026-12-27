import { addDays, daysBetween, fromDayNumber, toDayNumber, today } from './dates';
import { PRAYER_IDS } from './salah';
import type { DateStr, PrayerId, QadaPastRec, SalahRec, Table } from './types';

/*
 * How the outstanding total works
 * -------------------------------
 * The total is never stored. It is always worked out from three things the user saved:
 *   1. daily Salah records marked "Didn't pray" (see `missedAt` on SalahRec)
 *   2. past entries from the calculator (prayers + first day + last day)
 *   3. make-up prayers entered by hand in the Qada section
 *
 * Each prayer on each calendar day can be counted once at most, however many entries mention it.
 * A day recorded as prayed on time (alone or in jama'ah) is never counted as missed.
 * "Prayed as qada" in the daily record does not change the total.
 * Entries are replayed in the order they were made and the total stops at zero at every step.
 */

export type QadaInputs = {
  salah: Table<'salah'>;
  past: Table<'qadaPast'>;
  makeups: Table<'qadaMakeup'>;
};

export type QadaTotal = { outstanding: number; missed: number; madeUp: number };
export type QadaTotals = Record<PrayerId, QadaTotal>;

type PastItem = QadaPastRec & { id: string };

const sortedPast = (past: Table<'qadaPast'>): PastItem[] =>
  Object.entries(past)
    .map(([id, rec]) => ({ id, ...rec }))
    .sort((a, b) => a.addedAt - b.addedAt || (a.id < b.id ? -1 : 1));

/**
 * True when a daily record stops this day being counted by a past entry:
 * prayed on time (whenever it was recorded), or already logged as qada before the entry was added.
 */
function dailyExcludes(salah: SalahRec | undefined, pastAddedAt: number): boolean {
  if (!salah) return false;
  if (salah.status === 'alone' || salah.status === 'jamaah') return true;
  return salah.status === 'qada' && salah.since < pastAddedAt;
}

export function computeQada({ salah, past, makeups }: QadaInputs): QadaTotals {
  const pasts = sortedPast(past);
  const daily: Record<PrayerId, Map<number, SalahRec>> = {
    fajr: new Map(),
    dhuhr: new Map(),
    asr: new Map(),
    maghrib: new Map(),
    isha: new Map(),
  };
  for (const rec of Object.values(salah)) daily[rec.prayer].set(toDayNumber(rec.date), rec);

  const totals = {} as QadaTotals;
  for (const prayer of PRAYER_IDS) {
    const records = daily[prayer];
    // Every way a day can be counted, earliest first.
    const sources: { at: number; start: number; end: number; past: boolean }[] = [];
    for (const [day, rec] of records) {
      if (rec.missedAt) sources.push({ at: rec.missedAt, start: day, end: day, past: false });
    }
    for (const p of pasts) {
      if (!p.prayers.includes(prayer)) continue;
      sources.push({
        at: p.addedAt,
        start: toDayNumber(p.start),
        end: toDayNumber(p.end),
        past: true,
      });
    }
    sources.sort((a, b) => a.at - b.at);

    const counted = new Set<number>();
    const events: { at: number; delta: number }[] = [];
    let missed = 0;
    for (const s of sources) {
      let added = 0;
      for (let day = s.start; day <= s.end; day++) {
        if (counted.has(day)) continue;
        if (s.past && dailyExcludes(records.get(day), s.at)) continue;
        counted.add(day);
        added++;
      }
      missed += added;
      if (added) events.push({ at: s.at, delta: added });
    }
    for (const m of Object.values(makeups)) {
      if (m.prayer === prayer) events.push({ at: m.addedAt, delta: -m.count });
    }
    events.sort((a, b) => a.at - b.at || b.delta - a.delta);

    let outstanding = 0;
    let madeUp = 0;
    for (const e of events) {
      if (e.delta < 0) {
        const used = Math.min(outstanding, -e.delta);
        madeUp += used;
        outstanding -= used;
      } else {
        outstanding += e.delta;
      }
    }
    totals[prayer] = { outstanding, missed, madeUp };
  }
  return totals;
}

export const totalOutstanding = (t: QadaTotals) =>
  PRAYER_IDS.reduce((sum, p) => sum + t[p].outstanding, 0);

export type PastPreview = {
  /** Calendar days in the range. */
  days: number;
  /** Days in the range that are after today. */
  futureDays: number;
  rows: {
    prayer: PrayerId;
    days: number;
    /** Already in the total from a daily record or another past entry. */
    alreadyCounted: number;
    /** Recorded in daily Salah as prayed, so not counted. */
    recordedPrayed: number;
    toAdd: number;
  }[];
  totalToAdd: number;
};

/** Works out what a past entry would add, before anything is saved. */
export function previewPast(
  entry: Pick<QadaPastRec, 'prayers' | 'start' | 'end'>,
  inputs: Pick<QadaInputs, 'salah' | 'past'>,
  opts: { ignoreId?: string; now?: DateStr } = {}
): PastPreview {
  const now = opts.now ?? today();
  const days = daysBetween(entry.start, entry.end);
  const others = sortedPast(inputs.past).filter((p) => p.id !== opts.ignoreId);
  const addedAt = (opts.ignoreId && inputs.past[opts.ignoreId]?.addedAt) || Number.MAX_SAFE_INTEGER;
  const from = toDayNumber(entry.start);
  const to = toDayNumber(entry.end);

  const rows = PRAYER_IDS.filter((p) => entry.prayers.includes(p)).map((prayer) => {
    const ranges = others
      .filter((p) => p.prayers.includes(prayer))
      .map((p) => [toDayNumber(p.start), toDayNumber(p.end)] as const);
    let alreadyCounted = 0;
    let recordedPrayed = 0;
    for (let day = from; day <= to; day++) {
      const rec = inputs.salah[`salah:${fromDayNumber(day)}:${prayer}`];
      if (rec?.missedAt) alreadyCounted++;
      else if (dailyExcludes(rec, addedAt)) recordedPrayed++;
      else if (ranges.some(([a, b]) => day >= a && day <= b)) alreadyCounted++;
    }
    return { prayer, days, alreadyCounted, recordedPrayed, toAdd: days - alreadyCounted - recordedPrayed };
  });
  return {
    days,
    futureDays: daysBetween(entry.start > now ? entry.start : addDays(now, 1), entry.end),
    rows,
    totalToAdd: rows.reduce((sum, r) => sum + r.toAdd, 0),
  };
}
