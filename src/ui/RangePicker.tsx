import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { create } from 'zustand';
import { addDays, rangeFor, rangeLabel, shiftRange, today, type Range, type RangeMode } from '@/core/dates';
import { useWeekStart } from '@/data/actions';
import { Button, IconButton } from './Button';
import { DateField } from './DatePicker';
import { Segmented } from './Segmented';
import { Sheet } from './Sheet';
import { T } from './T';
import { color } from './theme';

/** The chosen period is shared by a dashboard and its detail pages, so tapping in keeps the same dates. */
type Section = 'deen' | 'wellness';
const useRanges = create<Partial<Record<Section, Range>>>(() => ({}));

export function useRange(section: Section): [Range, (r: Range) => void] {
  const weekStart = useWeekStart();
  const stored = useRanges((s) => s[section]);
  const range = stored ?? rangeFor('month', today(), weekStart);
  return [range, (r) => useRanges.setState({ [section]: r })];
}

const LABELS: Record<RangeMode, string> = {
  day: 'Day',
  week: 'Week',
  month: 'Month',
  year: 'Year',
  custom: 'Custom',
};

export function RangePicker({ range, onChange, withDay }: { range: Range; onChange: (r: Range) => void; withDay?: boolean }) {
  const weekStart = useWeekStart();
  const [custom, setCustom] = useState(false);
  const [start, setStart] = useState(range.start);
  const [end, setEnd] = useState(range.end);
  const now = today();
  const modes: RangeMode[] = [...(withDay ? (['day'] as const) : []), 'week', 'month', 'year', 'custom'];

  const choose = (mode: RangeMode) => {
    if (mode === 'custom') {
      setStart(range.mode === 'custom' ? range.start : addDays(now, -29));
      setEnd(range.mode === 'custom' ? range.end : now);
      setCustom(true);
      return;
    }
    // Stay near what is on screen, but never jump past today.
    const anchor = range.start > now ? now : range.end < now ? range.end : now;
    onChange(rangeFor(mode, anchor, weekStart));
  };

  return (
    <View style={{ gap: 10 }}>
      <Segmented
        label="Period"
        options={modes.map((m) => ({ value: m, label: LABELS[m] }))}
        value={range.mode}
        onChange={choose}
      />
      <View style={styles.row}>
        <IconButton
          icon="caret-left"
          label="Earlier"
          onPress={() => onChange(shiftRange(range, -1, weekStart))}
          size={40}
          iconSize={18}
          weight="bold"
          bg={color.wash}
        />
        <T v="h3" center style={{ flex: 1 }} aria-live="polite">
          {rangeLabel(range)}
        </T>
        <IconButton
          icon="caret-right"
          label="Later"
          disabled={range.end >= now}
          onPress={() => onChange(shiftRange(range, 1, weekStart))}
          size={40}
          iconSize={18}
          weight="bold"
          bg={color.wash}
        />
      </View>
      <Sheet
        open={custom}
        onClose={() => setCustom(false)}
        title="Choose your dates"
        footer={
          <Button
            label="Show these dates"
            onPress={() => {
              onChange({ mode: 'custom', start, end });
              setCustom(false);
            }}
          />
        }>
        <DateField label="First day" value={start} max={end} onChange={setStart} />
        <DateField label="Last day" value={end} min={start} max={now} onChange={setEnd} />
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center' },
});
