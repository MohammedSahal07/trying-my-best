import type { DateStr } from './types';

/*
 * Dates are plain YYYY-MM-DD strings. All arithmetic goes through UTC day numbers, so clock changes
 * and time zones can never add or lose a day. Only `today()` looks at the device's local clock.
 */

const DAY_MS = 86_400_000;

export const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];
export const WEEKDAYS = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const pad = (n: number, width = 2) => String(n).padStart(width, '0');

export function makeDate(year: number, month: number, day: number): DateStr {
  return `${pad(year, 4)}-${pad(month)}-${pad(day)}`;
}

export function parts(date: DateStr): { year: number; month: number; day: number } {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
}

export function today(now: Date = new Date()): DateStr {
  return makeDate(now.getFullYear(), now.getMonth() + 1, now.getDate());
}

export function toDayNumber(date: DateStr): number {
  const { year, month, day } = parts(date);
  const d = new Date(0);
  d.setUTCFullYear(year, month - 1, day);
  return Math.round(d.getTime() / DAY_MS);
}

export function fromDayNumber(n: number): DateStr {
  const d = new Date(n * DAY_MS);
  return makeDate(d.getUTCFullYear(), d.getUTCMonth() + 1, d.getUTCDate());
}

export function isValidDate(date: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  return fromDayNumber(toDayNumber(date)) === date;
}

export const addDays = (date: DateStr, days: number): DateStr =>
  fromDayNumber(toDayNumber(date) + days);

/** Whole days in a range, counting both the first and the last day. */
export const daysBetween = (start: DateStr, end: DateStr): number =>
  Math.max(0, toDayNumber(end) - toDayNumber(start) + 1);

export const isLeapYear = (year: number): boolean =>
  (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;

export const daysInYear = (year: number): number => (isLeapYear(year) ? 366 : 365);

export function daysInMonth(year: number, month: number): number {
  return [31, isLeapYear(year) ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][month - 1];
}

/** 0 = Sunday … 6 = Saturday */
export const weekday = (date: DateStr): number => (((toDayNumber(date) + 4) % 7) + 7) % 7;

export function startOfWeek(date: DateStr, weekStart: number): DateStr {
  return addDays(date, -((weekday(date) - weekStart + 7) % 7));
}

export function addMonths(date: DateStr, months: number): DateStr {
  const { year, month, day } = parts(date);
  const index = year * 12 + (month - 1) + months;
  const y = Math.floor(index / 12);
  const m = (index % 12) + 1;
  return makeDate(y, m, Math.min(day, daysInMonth(y, m)));
}

export function eachDay(start: DateStr, end: DateStr): DateStr[] {
  const out: DateStr[] = [];
  for (let n = toDayNumber(start), last = toDayNumber(end); n <= last; n++) out.push(fromDayNumber(n));
  return out;
}

export const minDate = (a: DateStr, b: DateStr) => (a < b ? a : b);
export const maxDate = (a: DateStr, b: DateStr) => (a > b ? a : b);

/* ---------- Wording ---------- */

export function formatDate(date: DateStr, opts: { weekday?: boolean; year?: boolean } = {}): string {
  const { year, month, day } = parts(date);
  const base = `${day} ${MONTHS[month - 1].slice(0, 3)}${opts.year === false ? '' : ` ${year}`}`;
  return opts.weekday ? `${WEEKDAYS[weekday(date)].slice(0, 3)} ${base}` : base;
}

export function relativeDay(date: DateStr, now: DateStr = today()): string {
  if (date === now) return 'Today';
  if (date === addDays(now, -1)) return 'Yesterday';
  return formatDate(date, { weekday: true, year: date.slice(0, 4) !== now.slice(0, 4) });
}

/* ---------- Ranges ---------- */

export type RangeMode = 'day' | 'week' | 'month' | 'year' | 'custom';
export type Range = { mode: RangeMode; start: DateStr; end: DateStr };

export function rangeFor(mode: Exclude<RangeMode, 'custom'>, anchor: DateStr, weekStart = 1): Range {
  const { year, month } = parts(anchor);
  if (mode === 'day') return { mode, start: anchor, end: anchor };
  if (mode === 'week') {
    const start = startOfWeek(anchor, weekStart);
    return { mode, start, end: addDays(start, 6) };
  }
  if (mode === 'month') {
    return {
      mode,
      start: makeDate(year, month, 1),
      end: makeDate(year, month, daysInMonth(year, month)),
    };
  }
  return { mode, start: makeDate(year, 1, 1), end: makeDate(year, 12, 31) };
}

export function shiftRange(range: Range, by: number, weekStart = 1): Range {
  if (range.mode === 'custom') {
    const length = daysBetween(range.start, range.end) * by;
    return { mode: 'custom', start: addDays(range.start, length), end: addDays(range.end, length) };
  }
  if (range.mode === 'day') return rangeFor('day', addDays(range.start, by), weekStart);
  if (range.mode === 'week') return rangeFor('week', addDays(range.start, 7 * by), weekStart);
  return rangeFor(range.mode, addMonths(range.start, range.mode === 'month' ? by : by * 12), weekStart);
}

export function rangeLabel(range: Range): string {
  const { year, month } = parts(range.start);
  if (range.start === range.end) return formatDate(range.start, { weekday: true });
  if (range.mode === 'year') return String(year);
  if (range.mode === 'month') return `${MONTHS[month - 1]} ${year}`;
  const sameYear = range.start.slice(0, 4) === range.end.slice(0, 4);
  return `${formatDate(range.start, { year: !sameYear })} to ${formatDate(range.end)}`;
}

/** Days in the range that have already happened (including today). */
export function daysSoFar(range: Range, now: DateStr = today()): number {
  if (range.start > now) return 0;
  return daysBetween(range.start, minDate(range.end, now));
}

export type Bucket = { key: string; label: string; long: string; start: DateStr; end: DateStr };

/** Splits a range into chart columns: days, then weeks, then months, then years as it gets longer. */
export function bucketsFor(range: Range, weekStart = 1): Bucket[] {
  const days = daysBetween(range.start, range.end);
  if (range.mode !== 'year' && days <= 31) {
    return eachDay(range.start, range.end).map((d) => ({
      key: d,
      label: days <= 7 ? WEEKDAYS[weekday(d)].slice(0, 3) : String(parts(d).day),
      long: formatDate(d, { weekday: true }),
      start: d,
      end: d,
    }));
  }
  const out: Bucket[] = [];
  let cursor = range.start;
  while (cursor <= range.end) {
    const { year, month } = parts(cursor);
    let end: DateStr;
    let label: string;
    let long: string;
    if (range.mode !== 'year' && days <= 120) {
      end = minDate(addDays(startOfWeek(cursor, weekStart), 6), range.end);
      label = formatDate(cursor, { year: false });
      long = `${formatDate(cursor, { year: false })} to ${formatDate(end)}`;
    } else if (range.mode === 'year' || days <= 366 * 3) {
      end = minDate(makeDate(year, month, daysInMonth(year, month)), range.end);
      label = MONTHS[month - 1].slice(0, days > 366 ? 1 : 3);
      long = `${MONTHS[month - 1]} ${year}`;
    } else {
      end = minDate(makeDate(year, 12, 31), range.end);
      label = String(year);
      long = String(year);
    }
    out.push({ key: cursor, label, long, start: cursor, end });
    cursor = addDays(end, 1);
  }
  return out;
}
