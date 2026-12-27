import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import {
  addDays,
  addMonths,
  daysInMonth,
  formatDate,
  makeDate,
  MONTHS,
  parts,
  relativeDay,
  startOfWeek,
  today,
  WEEKDAYS,
} from '@/core/dates';
import type { DateStr } from '@/core/types';
import { useWeekStart } from '@/data/actions';
import { Button, IconButton } from './Button';
import { Labelled } from './Field';
import { Icon } from './Icon';
import { Sheet } from './Sheet';
import { T } from './T';
import { Tap } from './Tap';
import { color, radius } from './theme';

/** Weekday letters in the order chosen in Settings. */
export const weekdayRow = (weekStart: number) => Array.from({ length: 7 }, (_, i) => WEEKDAYS[(weekStart + i) % 7]);

/** The month laid out in weeks. Days outside the month are null. */
export function monthCells(year: number, month: number, weekStart: number): (DateStr | null)[] {
  const first = makeDate(year, month, 1);
  const last = makeDate(year, month, daysInMonth(year, month));
  const cells: (DateStr | null)[] = [];
  for (let d = startOfWeek(first, weekStart); d < first; d = addDays(d, 1)) cells.push(null);
  for (let d = first; d <= last; d = addDays(d, 1)) cells.push(d);
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function CalendarPicker({
  value,
  onChange,
  max,
  min,
}: {
  value: DateStr;
  onChange: (d: DateStr) => void;
  max?: DateStr;
  min?: DateStr;
}) {
  const weekStart = useWeekStart();
  const [view, setView] = useState(value.slice(0, 7) + '-01');
  const [mode, setMode] = useState<'days' | 'months'>('days');
  const { year, month } = parts(view);
  const now = today();
  const blocked = (d: DateStr) => Boolean((max && d > max) || (min && d < min));

  return (
    <View style={{ gap: 12 }}>
      <View style={styles.head}>
        <IconButton
          icon="caret-left"
          label={mode === 'days' ? 'Previous month' : 'Previous year'}
          onPress={() => setView(addMonths(view, mode === 'days' ? -1 : -12))}
          bg={color.wash}
          size={40}
          iconSize={18}
          weight="bold"
        />
        <Tap onPress={() => setMode(mode === 'days' ? 'months' : 'days')} style={styles.title} aria-label="Choose month and year">
          <T v="h3">{mode === 'days' ? `${MONTHS[month - 1]} ${year}` : String(year)}</T>
          <Icon name={mode === 'days' ? 'caret-down' : 'caret-up'} size={14} weight="bold" />
        </Tap>
        <IconButton
          icon="caret-right"
          label={mode === 'days' ? 'Next month' : 'Next year'}
          onPress={() => setView(addMonths(view, mode === 'days' ? 1 : 12))}
          bg={color.wash}
          size={40}
          iconSize={18}
          weight="bold"
        />
      </View>
      {mode === 'months' ? (
        <View style={styles.grid}>
          {MONTHS.map((m, i) => (
            <Tap
              key={m}
              onPress={() => {
                setView(makeDate(year, i + 1, 1));
                setMode('days');
              }}
              style={[styles.monthCell, i + 1 === month && { backgroundColor: color.black }]}>
              <T v="label" color={i + 1 === month ? '#FFFFFF' : color.ink}>
                {m.slice(0, 3)}
              </T>
            </Tap>
          ))}
        </View>
      ) : (
        <View>
          <View style={styles.grid}>
            {weekdayRow(weekStart).map((w) => (
              <T key={w} v="tiny" center style={styles.cellWidth} aria-label={w}>
                {w.slice(0, 2)}
              </T>
            ))}
          </View>
          <View style={styles.grid}>
            {monthCells(year, month, weekStart).map((d, i) =>
              d ? (
                <View key={d} style={styles.cellWidth}>
                  <Tap
                    disabled={blocked(d)}
                    aria-label={formatDate(d, { weekday: true })}
                    aria-selected={d === value}
                    onPress={() => onChange(d)}
                    style={[
                      styles.day,
                      d === now && { borderColor: color.black },
                      d === value && { backgroundColor: color.black },
                    ]}>
                    <T v="label" color={d === value ? '#FFFFFF' : color.ink} tabular>
                      {parts(d).day}
                    </T>
                  </Tap>
                </View>
              ) : (
                <View key={`e${i}`} style={styles.cellWidth} />
              )
            )}
          </View>
        </View>
      )}
    </View>
  );
}

export function DateSheet({
  open,
  onClose,
  value,
  onChange,
  title = 'Choose a date',
  max,
  min,
}: {
  open: boolean;
  onClose: () => void;
  value: DateStr;
  onChange: (d: DateStr) => void;
  title?: string;
  max?: DateStr;
  min?: DateStr;
}) {
  const now = today();
  return (
    <Sheet open={open} onClose={onClose} title={title}>
      <CalendarPicker
        key={open ? value : 'closed'}
        value={value}
        max={max}
        min={min}
        onChange={(d) => {
          onChange(d);
          onClose();
        }}
      />
      {value !== now && (!max || now <= max) && (!min || now >= min) ? (
        <Button
          kind="secondary"
          label="Go to today"
          onPress={() => {
            onChange(now);
            onClose();
          }}
        />
      ) : null}
    </Sheet>
  );
}

export function DateField({
  label,
  value,
  onChange,
  max,
  min,
  hint,
}: {
  label: string;
  value: DateStr;
  onChange: (d: DateStr) => void;
  max?: DateStr;
  min?: DateStr;
  hint?: string;
}) {
  const [open, setOpen] = useState(false);
  return (
    <Labelled label={label} hint={hint}>
      <Tap squeeze={0.99} onPress={() => setOpen(true)} style={styles.field} aria-label={`${label}: ${relativeDay(value)}`}>
        <Icon name="calendar-blank" size={20} />
        <T color={color.ink} style={{ flex: 1 }}>
          {relativeDay(value)}
        </T>
        <Icon name="caret-down" size={15} weight="bold" color={color.muted} />
      </Tap>
      <DateSheet open={open} onClose={() => setOpen(false)} value={value} onChange={onChange} title={label} max={max} min={min} />
    </Labelled>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  title: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 40, paddingHorizontal: 12, borderRadius: radius.pill },
  grid: { flexDirection: 'row', flexWrap: 'wrap', rowGap: 4 },
  cellWidth: { width: `${100 / 7}%`, alignItems: 'center' },
  day: {
    width: 42,
    height: 42,
    borderRadius: 21,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  monthCell: { width: '33.33%', minHeight: 52, alignItems: 'center', justifyContent: 'center', borderRadius: radius.m },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    minHeight: 50,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: '#DEDEE4',
    paddingHorizontal: 15,
  },
});
