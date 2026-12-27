import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { bucketsFor, rangeFor, today, type Range } from '@/core/dates';
import { inRange, perBucket } from '@/core/totals';
import { saveQuran, useWeekStart } from '@/data/actions';
import { QuranEntryList } from '@/features/deen/QuranEntryList';
import { useQuranEntries } from '@/features/deen/useDeen';
import { Button } from '@/ui/Button';
import { BarChart } from '@/ui/charts';
import { DateField } from '@/ui/DatePicker';
import { toast } from '@/ui/feedback';
import { NumberField, readNumber } from '@/ui/Field';
import { formatMinutes, plural } from '@/ui/format';
import { RangePicker } from '@/ui/RangePicker';
import { Empty, Screen, Section } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';
import { hue } from '@/ui/theme';

type Type = 'read' | 'listen';
/** Nobody can read for more minutes than there are in a day. */
const DAY_MINUTES = 1440;

export default function QuranScreen() {
  const [type, setType] = useState<Type>('read');
  const router = useRouter();
  return (
    <Screen
      title="Qur’an"
      back="/deen"
      right={
        <Button
          kind="secondary"
          size="s"
          label="Progress"
          icon="calendar-dots"
          onPress={() => router.push(type === 'read' ? '/deen/details/reading' : '/deen/details/listening')}
        />
      }>
      <Segmented
        label="Reading or listening"
        options={[
          { value: 'read', label: 'Reading' },
          { value: 'listen', label: 'Listening' },
        ]}
        value={type}
        onChange={setType}
      />
      <Ask key={type} type={type} />
      <Time key={`t${type}`} type={type} />
    </Screen>
  );
}

function Ask({ type }: { type: Type }) {
  const now = today();
  const [minutes, setMinutes] = useState('');
  const [date, setDate] = useState(now);
  const entries = useQuranEntries(type);
  const onDay = entries.filter((e) => e.date === date).reduce((n, e) => n + e.minutes, 0);
  const n = readNumber(minutes) ?? 0;
  const over = n + onDay > DAY_MINUTES;
  const verb = type === 'read' ? 'read' : 'listen';

  const save = () => {
    if (n < 1 || over) return;
    const undo = saveQuran({ type, date, minutes: n });
    setMinutes('');
    toast(`${plural(n, 'minute')} of ${type === 'read' ? 'reading' : 'listening'} saved.`, { label: 'Undo', run: undo });
  };

  return (
    <View style={{ gap: 16 }}>
      <T v="title" heading={2} style={{ fontSize: 26, lineHeight: 34 }}>
        {date === now ? `How many minutes did you ${verb} today?` : `How many minutes did you ${verb} on this day?`}
      </T>
      <NumberField
        label="Minutes"
        hideLabel
        value={minutes}
        onChange={(t) => setMinutes(t.slice(0, 4))}
        steps={5}
        big
        unit="min"
        onSubmit={save}
        testID="quran-minutes"
      />
      {over ? (
        <T v="small" role="alert" color="#B3261E">
          A day has 1,440 minutes. You already have {formatMinutes(onDay)} on this day.
        </T>
      ) : onDay ? (
        <T v="small">{formatMinutes(onDay)} already saved for this day. This will be added to it.</T>
      ) : null}
      <DateField label="Date" value={date} onChange={setDate} max={now} />
      <Button
        label={`Save ${type === 'read' ? 'reading' : 'listening'} time`}
        disabled={n < 1 || over}
        onPress={save}
        testID="save-quran"
      />
    </View>
  );
}

function Time({ type }: { type: Type }) {
  const weekStart = useWeekStart();
  const [range, setRange] = useState<Range>(() => rangeFor('week', today(), weekStart));
  const entries = useQuranEntries(type);
  const items = inRange(entries, range);
  const total = items.reduce((n, e) => n + e.minutes, 0);
  const buckets = bucketsFor(range, weekStart);
  const h = type === 'read' ? hue.reading : hue.listening;
  const word = type === 'read' ? 'reading' : 'listening';
  if (!entries.length) {
    return (
      <Empty
        icon={type === 'read' ? 'book-open-text' : 'headphones'}
        hue={h}
        title={`No ${word} time yet`}
        body={`Enter your first minutes above. You can add past dates too.`}
      />
    );
  }
  return (
    <Section title={type === 'read' ? 'Reading time' : 'Listening time'}>
      <RangePicker range={range} onChange={setRange} withDay />
      <View style={{ gap: 2 }}>
        <T v="figure">{items.length ? formatMinutes(total) : 'Not recorded'}</T>
        <T v="small">
          {items.length
            ? `Recorded on ${plural(new Set(items.map((i) => i.date)).size, 'day')}`
            : `No ${word} time saved for these dates.`}
        </T>
      </View>
      {items.length && range.mode !== 'day' ? (
        <BarChart
          name={`${word} minutes`}
          buckets={buckets}
          values={perBucket(items, (e) => e.minutes, buckets)}
          hue={h}
          unit="min"
        />
      ) : null}
      <QuranEntryList items={items} />
    </Section>
  );
}
