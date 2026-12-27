import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { bucketsFor, isValidDate, rangeFor, relativeDay, today, type Range } from '@/core/dates';
import { inRange, perBucket } from '@/core/totals';
import { addToTally, deleteTallyItem, setTallyCount, tallyCountId, useWeekStart } from '@/data/actions';
import { useTable } from '@/data/store';
import { CounterButton, CountSheet, ItemSheet } from '@/features/deen/TallyScreen';
import { TALLY } from '@/features/deen/tallyWords';
import { useTallyCounts } from '@/features/deen/useDeen';
import { Button, IconButton } from '@/ui/Button';
import { BarChart } from '@/ui/charts';
import { DateField } from '@/ui/DatePicker';
import { confirm, toast } from '@/ui/feedback';
import { formatNumber, plural } from '@/ui/format';
import { RangePicker } from '@/ui/RangePicker';
import { Empty, List, Row, Screen, Section } from '@/ui/Screen';
import { isArabic, T } from '@/ui/T';
import { hue } from '@/ui/theme';

/** One dhikr or du'a: a large counter, its history, and editing. */
export default function TallyItemScreen() {
  const { id, date: asked } = useLocalSearchParams<{ id: string; date?: string }>();
  const router = useRouter();
  const item = useTable('tallyItem')[id];
  const now = today();
  const weekStart = useWeekStart();
  const [date, setDate] = useState(asked && isValidDate(asked) && asked <= now ? asked : now);
  const [range, setRange] = useState<Range>(() => rangeFor('week', now, weekStart));
  const [editing, setEditing] = useState(false);
  const [setting, setSetting] = useState<{ id: string; name: string; count: number; date: string } | null>(null);
  const counts = useTallyCounts(item?.type ?? 'dhikr', id);

  if (!item) {
    return (
      <Screen title="Not found" back="/deen">
        <Empty
          icon="question"
          hue={hue.qada}
          title="This item is no longer here"
          body="It may have been deleted on this or another device.">
          <Button label="Back to My Deen" onPress={() => router.replace('/deen')} />
        </Empty>
      </Screen>
    );
  }
  const w = TALLY[item.type];
  const count = counts.find((c) => c.id === tallyCountId(id, date))?.count;
  const within = inRange(counts, range).sort((a, b) => (a.date < b.date ? 1 : -1));
  const total = within.reduce((n, c) => n + c.count, 0);
  const allTime = counts.reduce((n, c) => n + c.count, 0);
  const buckets = bucketsFor(range, weekStart);

  return (
    <Screen
      title={isArabic(item.name) ? w.title : item.name}
      back={`/deen/${item.type}`}
      right={
        <View style={{ flexDirection: 'row' }}>
          <IconButton icon="pencil-simple" label={`Edit this ${w.item}`} onPress={() => setEditing(true)} />
          <IconButton
            icon="trash"
            label={`Delete this ${w.item}`}
            onPress={() =>
              confirm({
                title: `Delete this ${w.item}?`,
                body: counts.length
                  ? `${item.name} and its counts for ${plural(counts.length, 'day')} will be deleted.`
                  : `${item.name} will be deleted.`,
                confirm: 'Delete',
                danger: true,
                run: () => {
                  router.replace(`/deen/${item.type}`);
                  toast(`${item.name} deleted.`, { label: 'Undo', run: deleteTallyItem(id) });
                },
              })
            }
          />
        </View>
      }>
      {isArabic(item.name) ? (
        <T v="arabic" center style={{ fontSize: 32, lineHeight: 58 }}>
          {item.name}
        </T>
      ) : null}
      {item.text ? (
        <T v={isArabic(item.text) ? 'arabic' : 'body'} center={isArabic(item.text)}>
          {item.text}
        </T>
      ) : null}
      <View style={{ alignItems: 'center', gap: 16 }}>
        <CounterButton count={count} size={236} h={w.hue} onPress={() => addToTally(item.type, id, date, 1)} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            kind="secondary"
            size="s"
            icon="minus"
            label="Take one off"
            disabled={!count}
            onPress={() => addToTally(item.type, id, date, -1)}
          />
          <Button
            kind="secondary"
            size="s"
            icon="pencil-simple"
            label="Type a number"
            onPress={() => setSetting({ id, name: item.name, count: count ?? 0, date })}
          />
        </View>
      </View>
      <DateField label="Counting for" value={date} onChange={setDate} max={now} />
      <Section title="History">
        {counts.length ? (
          <>
            <T>
              {formatNumber(allTime)} in total, over {plural(counts.length, 'recorded day')}.
            </T>
            <RangePicker range={range} onChange={setRange} withDay />
            <T v="figure">{within.length ? formatNumber(total) : 'Not recorded'}</T>
            {within.length && range.mode !== 'day' ? (
              <BarChart
                name={`${item.name} counts`}
                buckets={buckets}
                values={perBucket(within, (c) => c.count, buckets)}
                hue={w.hue}
                unit="times"
              />
            ) : null}
            <List>
              {within.slice(0, 60).map((c) => (
                <Row
                  key={c.id}
                  title={plural(c.count, 'time')}
                  note={relativeDay(c.date)}
                  right={
                    <View style={{ flexDirection: 'row' }}>
                      <IconButton
                        icon="pencil-simple"
                        label={`Edit count for ${relativeDay(c.date)}`}
                        onPress={() => setSetting({ id, name: item.name, count: c.count, date: c.date })}
                      />
                      <IconButton
                        icon="trash"
                        label={`Delete count for ${relativeDay(c.date)}`}
                        onPress={() =>
                          toast('Count deleted.', { label: 'Undo', run: setTallyCount(item.type, id, c.date, null) })
                        }
                      />
                    </View>
                  }
                />
              ))}
            </List>
          </>
        ) : (
          <T>Your counts will be listed here, day by day.</T>
        )}
      </Section>
      <ItemSheet
        open={editing}
        type={item.type}
        onClose={() => setEditing(false)}
        existing={{ id, name: item.name, text: item.text }}
      />
      <CountSheet
        key={setting ? `${setting.date}${setting.count}` : 'none'}
        target={setting}
        type={item.type}
        date={setting?.date ?? date}
        onClose={() => setSetting(null)}
      />
    </Screen>
  );
}
