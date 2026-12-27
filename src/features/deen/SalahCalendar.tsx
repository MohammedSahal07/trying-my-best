import { useState } from 'react';
import { View } from 'react-native';
import { daysBetween, type Range } from '@/core/dates';
import { isPrayed, PRAYER_IDS, PRAYERS, salahDay, statusLabel } from '@/core/salah';
import type { DateStr, PrayerId } from '@/core/types';
import { useTable } from '@/data/store';
import { RecordCalendar } from '@/ui/calendar';
import { Legend } from '@/ui/charts';
import { DayRing } from '@/ui/DayRing';
import { T } from '@/ui/T';
import { hue, prayerHue } from '@/ui/theme';
import { SalahDaySheet } from './SalahDaySheet';

const ALL = hue.reading.solid;
const SOME = '#A9D8C5';

/** Every day of the period. Each small circle has five parts, one per prayer, starting with Fajr at the top. */
export function SalahCalendar({
  range,
  onRange,
  only,
}: {
  range: Range;
  onRange: (r: Range) => void;
  /** Shows a single prayer instead of all five. */
  only?: PrayerId;
}) {
  const table = useTable('salah');
  const [open, setOpen] = useState<DateStr | null>(null);
  const short = daysBetween(range.start, range.end) <= 45;

  const filtered = (d: DateStr) => {
    const day = salahDay(table, d);
    return only ? { [only]: day[only] } : day;
  };
  const dayColor = (d: DateStr) => {
    const day = salahDay(table, d);
    if (only) {
      const s = day[only];
      return !s ? null : isPrayed(s) ? prayerHue[only].solid : '#3A3A40';
    }
    const prayed = PRAYER_IDS.filter((p) => isPrayed(day[p])).length;
    if (prayed === 5) return ALL;
    return Object.keys(day).length ? SOME : null;
  };
  const describe = (d: DateStr) => {
    const day = salahDay(table, d);
    if (!Object.keys(day).length) return 'Not recorded';
    return PRAYERS.filter((p) => !only || p.id === only)
      .map((p) => `${p.name}: ${statusLabel(day[p.id])}`)
      .join(', ');
  };

  return (
    <View style={{ gap: 16 }}>
      <RecordCalendar
        range={range}
        onRange={onRange}
        onDay={setOpen}
        renderDay={(d, size) => <DayRing day={filtered(d)} size={size} />}
        dayColor={dayColor}
        describe={describe}
      />
      {short ? (
        <T v="small">
          Each circle starts with Fajr at the top. Full colour means prayed, pale means prayed as qada, dark means didn’t pray,
          and grey means not recorded.
        </T>
      ) : only ? (
        <Legend
          items={[
            { label: 'Prayed', color: prayerHue[only].solid },
            { label: 'Didn’t pray', color: '#3A3A40' },
            { label: 'Not recorded', color: '#DCDCE2' },
          ]}
        />
      ) : (
        <Legend
          items={[
            { label: 'All five prayed', color: ALL },
            { label: 'Some recorded', color: SOME },
            { label: 'Not recorded', color: '#DCDCE2' },
          ]}
        />
      )}
      <SalahDaySheet date={open} onClose={() => setOpen(null)} />
    </View>
  );
}
