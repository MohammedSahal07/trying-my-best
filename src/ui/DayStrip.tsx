import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { addDays, formatDate, parts, relativeDay, startOfWeek, today, WEEKDAYS, weekday } from '@/core/dates';
import type { DateStr } from '@/core/types';
import { useWeekStart } from '@/data/actions';
import { IconButton } from './Button';
import { DateSheet } from './DatePicker';
import { tick } from './haptics';
import { Icon } from './Icon';
import { T } from './T';
import { Tap } from './Tap';
import { color, radius } from './theme';

/** One week at a time, for choosing which day to record. Tap the date for a full calendar. */
export function DayStrip({
  date,
  onChange,
  mark,
}: {
  date: DateStr;
  onChange: (d: DateStr) => void;
  /** Small drawing under the day, showing what is recorded. */
  mark: (d: DateStr) => ReactNode;
}) {
  const weekStart = useWeekStart();
  const [open, setOpen] = useState(false);
  const now = today();
  const start = startOfWeek(date, weekStart);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const move = (by: number) => {
    const next = addDays(date, by);
    onChange(next > now ? now : next);
  };
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.head}>
        <IconButton
          icon="caret-left"
          label="Earlier week"
          onPress={() => move(-7)}
          bg={color.wash}
          size={40}
          iconSize={18}
          weight="bold"
        />
        <Tap onPress={() => setOpen(true)} style={styles.date} aria-label={`${relativeDay(date)}. Choose another date`}>
          <T v="h3">{relativeDay(date)}</T>
          <Icon name="caret-down" size={14} weight="bold" />
        </Tap>
        <IconButton
          icon="caret-right"
          label="Later week"
          disabled={days[6] >= now}
          onPress={() => move(7)}
          bg={color.wash}
          size={40}
          iconSize={18}
          weight="bold"
        />
      </View>
      <View style={{ flexDirection: 'row' }}>
        {days.map((d) => {
          const on = d === date;
          return (
            <Tap
              key={d}
              disabled={d > now}
              aria-label={formatDate(d, { weekday: true })}
              aria-selected={on}
              onPress={() => {
                tick();
                onChange(d);
              }}
              style={[styles.day, on && { backgroundColor: color.black }]}>
              <T v="tiny" color={on ? '#FFFFFF' : color.muted}>
                {WEEKDAYS[weekday(d)].slice(0, 3)}
              </T>
              <T v="h3" tabular color={on ? '#FFFFFF' : color.ink}>
                {parts(d).day}
              </T>
              <View style={{ height: 22, justifyContent: 'center' }}>{mark(d)}</View>
            </Tap>
          );
        })}
      </View>
      <DateSheet open={open} onClose={() => setOpen(false)} value={date} onChange={onChange} max={now} title="Choose a day" />
    </View>
  );
}

const styles = StyleSheet.create({
  head: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  date: { flexDirection: 'row', alignItems: 'center', gap: 7, minHeight: 40, paddingHorizontal: 14 },
  day: { flex: 1, alignItems: 'center', gap: 1, paddingTop: 9, paddingBottom: 7, borderRadius: radius.m + 4 },
});
