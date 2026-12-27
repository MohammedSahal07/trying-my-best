import { eachDay, minDate, today, type Range } from './dates';
import type { DateStr, PrayerId, SalahRec, SalahStatus, Table } from './types';

export const PRAYERS: { id: PrayerId; name: string }[] = [
  { id: 'fajr', name: 'Fajr' },
  { id: 'dhuhr', name: 'Dhuhr' },
  { id: 'asr', name: 'Asr' },
  { id: 'maghrib', name: 'Maghrib' },
  { id: 'isha', name: 'Isha' },
];
export const PRAYER_IDS = PRAYERS.map((p) => p.id);
export const prayerName = (id: PrayerId) => PRAYERS.find((p) => p.id === id)!.name;

export const STATUSES: { id: SalahStatus; label: string; short: string }[] = [
  { id: 'alone', label: 'Prayed alone', short: 'Alone' },
  { id: 'jamaah', label: 'Prayed in jama’ah', short: 'Jama’ah' },
  { id: 'qada', label: 'Prayed as qada', short: 'As qada' },
  { id: 'missed', label: 'Didn’t pray', short: 'Didn’t pray' },
];
export const statusLabel = (s: SalahStatus | undefined) =>
  STATUSES.find((x) => x.id === s)?.label ?? 'Not recorded';

/** One record per prayer per day. The fixed id is what makes a second copy impossible. */
export const salahId = (date: DateStr, prayer: PrayerId) => `salah:${date}:${prayer}`;

export type SalahDay = Partial<Record<PrayerId, SalahStatus>>;

export function salahDay(table: Table<'salah'>, date: DateStr): SalahDay {
  const out: SalahDay = {};
  for (const p of PRAYER_IDS) {
    const rec = table[salahId(date, p)];
    if (rec) out[p] = rec.status;
  }
  return out;
}

export const isPrayed = (s: SalahStatus | undefined) => s === 'alone' || s === 'jamaah' || s === 'qada';

export type StatusCounts = Record<SalahStatus | 'none', number>;
const emptyCounts = (): StatusCounts => ({ alone: 0, jamaah: 0, qada: 0, missed: 0, none: 0 });

export type SalahSummary = {
  /** Days in the range up to today. */
  days: number;
  /** Days on which all five are recorded as prayed (alone, in jama’ah or as qada). */
  fullDays: number;
  /** Of those full days, how many include at least one prayed as qada. */
  fullDaysWithQada: number;
  /** Days with at least one prayer recorded. */
  recordedDays: number;
  counts: StatusCounts;
  byPrayer: Record<PrayerId, StatusCounts>;
};

export function summariseSalah(
  table: Table<'salah'>,
  range: Pick<Range, 'start' | 'end'>,
  now: DateStr = today()
): SalahSummary {
  const byPrayer = Object.fromEntries(PRAYER_IDS.map((p) => [p, emptyCounts()])) as Record<
    PrayerId,
    StatusCounts
  >;
  const counts = emptyCounts();
  let fullDays = 0;
  let fullDaysWithQada = 0;
  let recordedDays = 0;
  const days = range.start > now ? [] : eachDay(range.start, minDate(range.end, now));
  for (const date of days) {
    let prayed = 0;
    let recorded = 0;
    let qada = 0;
    for (const p of PRAYER_IDS) {
      const status = table[salahId(date, p)]?.status;
      const key = status ?? 'none';
      byPrayer[p][key]++;
      counts[key]++;
      if (status) recorded++;
      if (isPrayed(status)) prayed++;
      if (status === 'qada') qada++;
    }
    if (recorded) recordedDays++;
    if (prayed === 5) {
      fullDays++;
      if (qada) fullDaysWithQada++;
    }
  }
  return { days: days.length, fullDays, fullDaysWithQada, recordedDays, counts, byPrayer };
}

/**
 * Works out the record to save when an answer is chosen.
 * Saving the same answer again keeps both times, so it can never look like a new missed prayer.
 */
export function nextSalah(
  previous: SalahRec | undefined,
  date: DateStr,
  prayer: PrayerId,
  status: SalahStatus,
  now: number
): SalahRec {
  const rec: SalahRec = {
    date,
    prayer,
    status,
    since: previous?.status === status ? previous.since : now,
  };
  if (status === 'missed') rec.missedAt = previous?.missedAt ?? now;
  if (status === 'qada' && previous?.missedAt) rec.missedAt = previous.missedAt;
  return rec;
}
