import type { ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import {
  addDays,
  addMonths,
  daysBetween,
  formatDate,
  MONTHS,
  parts,
  rangeFor,
  startOfWeek,
  today,
  type Range,
} from '@/core/dates';
import type { DateStr } from '@/core/types';
import { useWeekStart } from '@/data/actions';
import { monthCells, weekdayRow } from './DatePicker';
import { useLayout } from './layout';
import { T } from './T';
import { Tap } from './Tap';
import { color, type Hue } from './theme';

type Props = {
  range: Range;
  /** What to draw for a day in week and month views. */
  renderDay: (date: DateStr, size: number) => ReactNode;
  /** Colour for a day in the year view. null means nothing is recorded. */
  dayColor: (date: DateStr) => string | null;
  /** Read out by screen readers, for example "Prayed: 4 of 5". */
  describe: (date: DateStr) => string;
  onDay: (date: DateStr) => void;
  onRange: (r: Range) => void;
};

/** A calendar that suits the chosen period: weeks for short periods, small months for long ones. */
export function RecordCalendar(props: Props) {
  const { range } = props;
  return daysBetween(range.start, range.end) <= 45 ? <DaysView {...props} /> : <MonthsView {...props} />;
}

function DaysView({ range, renderDay, describe, onDay }: Props) {
  const weekStart = useWeekStart();
  const { small } = useLayout();
  const now = today();
  const cells: (DateStr | null)[] = [];
  for (let d = startOfWeek(range.start, weekStart); d < range.start; d = addDays(d, 1)) cells.push(null);
  for (let d = range.start; d <= range.end; d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return (
    <View>
      <View style={styles.grid}>
        {weekdayRow(weekStart).map((w) => (
          <T key={w} v="tiny" center style={styles.cell} aria-label={w}>
            {w.slice(0, 3)}
          </T>
        ))}
      </View>
      <View style={[styles.grid, { rowGap: 6, marginTop: 8 }]}>
        {cells.map((d, i) =>
          d == null ? (
            <View key={`e${i}`} style={styles.cell} />
          ) : (
            <View key={d} style={styles.cell}>
              <Tap
                disabled={d > now}
                squeeze={0.9}
                onPress={() => onDay(d)}
                aria-label={`${formatDate(d, { weekday: true })}. ${d > now ? 'Not yet' : describe(d)}`}
                style={styles.dayBox}>
                {renderDay(d, small ? 36 : 42)}
                <View style={[StyleSheet.absoluteFill, styles.center]} pointerEvents="none">
                  <T v="small" tabular color={color.ink} medium={d === now} style={{ fontSize: 12.5 }}>
                    {parts(d).day}
                  </T>
                </View>
              </Tap>
              <View style={[styles.todayDot, d === now && { backgroundColor: color.black }]} />
            </View>
          )
        )}
      </View>
    </View>
  );
}

const MAX_MONTHS = 36;

function MonthsView({ range, dayColor, onRange }: Props) {
  const weekStart = useWeekStart();
  const now = today();
  const months: DateStr[] = [];
  for (let m = range.start.slice(0, 7) + '-01'; m <= range.end; m = addMonths(m, 1)) months.push(m);
  const shown = months.slice(-MAX_MONTHS);
  return (
    <View style={{ gap: 12 }}>
      {months.length > MAX_MONTHS ? <T v="small">Showing the last {MAX_MONTHS} months of these dates.</T> : null}
      <View style={styles.months}>
        {shown.map((m) => {
          const { year, month } = parts(m);
          const cells = monthCells(year, month, weekStart);
          const rows = Math.ceil(cells.length / 7);
          return (
            <Tap
              key={m}
              onPress={() => onRange(rangeFor('month', m, weekStart))}
              aria-label={`Open ${MONTHS[month - 1]} ${year}`}
              style={styles.month}>
              <T v="label" style={{ fontSize: 13 }}>
                {MONTHS[month - 1].slice(0, 3)}
                {range.mode === 'year' ? '' : ` ${year}`}
              </T>
              <Svg width="100%" viewBox={`0 0 70 ${rows * 10}`} style={{ aspectRatio: 70 / (rows * 10) }}>
                {cells.map((d, i) => {
                  if (!d || d < range.start || d > range.end) return null;
                  const fill = d > now ? null : dayColor(d);
                  return (
                    <Circle
                      key={d}
                      cx={(i % 7) * 10 + 5}
                      cy={Math.floor(i / 7) * 10 + 5}
                      r={fill ? 4 : 3.4}
                      fill={fill ?? (d > now ? '#F1F1F4' : '#DCDCE2')}
                    />
                  );
                })}
              </Svg>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

/** A filled circle whose strength shows how much was recorded that day. Used by everything except Salah. */
export function AmountDay({ value, max, hue, size }: { value: number | null; max: number; hue: Hue; size: number }) {
  if (value == null) return <View style={[styles.empty, { width: size, height: size, borderRadius: size / 2 }]} />;
  const strength = max > 0 ? 0.22 + 0.5 * Math.min(1, value / max) : 0.22;
  return (
    <View
      style={{ width: size, height: size, borderRadius: size / 2, overflow: 'hidden', borderWidth: 1.5, borderColor: hue.solid }}>
      <View style={{ flex: 1, backgroundColor: hue.solid, opacity: strength }} />
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap' },
  cell: { width: `${100 / 7}%`, alignItems: 'center' },
  dayBox: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 22 },
  center: { alignItems: 'center', justifyContent: 'center' },
  todayDot: { width: 5, height: 5, borderRadius: 3, marginTop: 1 },
  months: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -7, rowGap: 14 },
  month: { width: '33.33%', paddingHorizontal: 7, gap: 5 },
  empty: { backgroundColor: color.wash },
});
