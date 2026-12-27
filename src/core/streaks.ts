import { addDays, eachDay, minDate, today, type Range } from './dates';
import type { CommitmentKey, DateStr, Table } from './types';

export const COMMITMENTS: { key: CommitmentKey; name: string; kept: string }[] = [
  { key: 'movies', name: 'Avoid movies', kept: 'Avoided movies' },
  { key: 'songs', name: 'Avoid songs', kept: 'Avoided songs' },
];

export const commitmentId = (key: CommitmentKey, date: DateStr) => `commitment:${key}:${date}`;

export type CommitmentSummary = {
  days: number;
  kept: number;
  notKept: number;
  notRecorded: number;
  /** Days in a row marked as kept, ending today (or yesterday if today has no entry yet). */
  current: number;
  /** All days ever marked as kept. */
  totalKept: number;
};

export function summariseCommitment(
  table: Table<'commitment'>,
  key: CommitmentKey,
  range: Pick<Range, 'start' | 'end'>,
  now: DateStr = today()
): CommitmentSummary {
  const at = (d: DateStr) => table[commitmentId(key, d)];
  let kept = 0;
  let notKept = 0;
  const days = range.start > now ? [] : eachDay(range.start, minDate(range.end, now));
  for (const d of days) {
    const rec = at(d);
    if (rec?.kept === true) kept++;
    else if (rec?.kept === false) notKept++;
  }
  let current = 0;
  let cursor = at(now) ? now : addDays(now, -1);
  while (at(cursor)?.kept) {
    current++;
    cursor = addDays(cursor, -1);
  }
  const totalKept = Object.values(table).filter((r) => r.key === key && r.kept).length;
  return { days: days.length, kept, notKept, notRecorded: days.length - kept - notKept, current, totalKept };
}
