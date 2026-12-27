import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { bucketsFor, formatDate, relativeDay, type Range } from '@/core/dates';
import { PRAYERS, STATUSES } from '@/core/salah';
import { COMMITMENTS, commitmentId } from '@/core/streaks';
import { groupByDate, inRange, perBucket } from '@/core/totals';
import type { CommitmentKey, DateStr, PrayerId, TallyType } from '@/core/types';
import { useWeekStart } from '@/data/actions';
import { useTable } from '@/data/store';
import { QuranEntryList } from '@/features/deen/QuranEntryList';
import { SalahCalendar } from '@/features/deen/SalahCalendar';
import { SalahDaySheet } from '@/features/deen/SalahDaySheet';
import { TALLY } from '@/features/deen/tallyWords';
import { useCommitments, useQuranEntries, useSalahSummary, useTallyCounts, useTallyItems } from '@/features/deen/useDeen';
import { Button } from '@/ui/Button';
import { AmountDay, RecordCalendar } from '@/ui/calendar';
import { BarChart, Legend, SplitBar } from '@/ui/charts';
import { Chip } from '@/ui/Chip';
import { DayRing } from '@/ui/DayRing';
import { formatMinutes, formatNumber, plural } from '@/ui/format';
import { RangePicker, useRange } from '@/ui/RangePicker';
import { Ring } from '@/ui/Ring';
import { Divider, Empty, List, Row, Screen, Section } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { T } from '@/ui/T';
import { hue, prayerHue, statusColor } from '@/ui/theme';

/** The records behind each circle on the My Deen dashboard. */
export default function DeenDetails() {
  const { metric, prayer } = useLocalSearchParams<{ metric: string; prayer?: string }>();
  if (metric === 'salah') return <SalahDetails first={PRAYERS.find((p) => p.id === prayer)?.id} />;
  if (metric === 'reading' || metric === 'listening')
    return <QuranDetails key={metric} type={metric === 'reading' ? 'read' : 'listen'} />;
  if (metric === 'dhikr' || metric === 'dua') return <TallyDetails key={metric} type={metric} />;
  return <CommitmentDetails />;
}

function SalahDetails({ first }: { first?: PrayerId }) {
  const [range, setRange] = useRange('deen');
  const [only, setOnly] = useState<PrayerId | undefined>(first);
  const s = useSalahSummary(range);
  const router = useRouter();
  const counts = only ? s.byPrayer[only] : s.counts;
  const order = ['jamaah', 'alone', 'qada', 'missed', 'none'] as const;
  const names = { ...Object.fromEntries(STATUSES.map((x) => [x.id, x.label])), none: 'Not recorded' } as Record<
    (typeof order)[number],
    string
  >;
  const prayed = counts.alone + counts.jamaah + counts.qada;

  return (
    <Screen
      title="Salah records"
      back="/deen"
      right={<Button size="s" label="Record" icon="plus" onPress={() => router.push('/deen/salah')} />}>
      <RangePicker range={range} onChange={setRange} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} role="radiogroup" aria-label="Prayer">
        <Chip role="radio" label="All five" on={!only} onPress={() => setOnly(undefined)} />
        {PRAYERS.map((p) => (
          <Chip key={p.id} role="radio" label={p.name} on={only === p.id} onPress={() => setOnly(p.id)} />
        ))}
      </View>
      <View style={{ gap: 4 }}>
        <T v="figure">{only ? `${prayed} of ${plural(s.days, 'day')}` : `${s.fullDays} of ${plural(s.days, 'day')}`}</T>
        <T>
          {only
            ? `${PRAYERS.find((p) => p.id === only)!.name} recorded as prayed.`
            : `All five prayers recorded as prayed.${s.fullDaysWithQada ? ` ${plural(s.fullDaysWithQada, 'of these days includes', 'of these days include')} a prayer prayed as qada.` : ''}`}
        </T>
      </View>
      <View style={{ gap: 12 }}>
        <SplitBar
          label={order.map((k) => `${names[k]}: ${counts[k]}`).join(', ')}
          height={14}
          parts={order.map((k) => ({ key: k, value: counts[k], color: statusColor[k] }))}
        />
        <Legend items={order.map((k) => ({ label: names[k], color: statusColor[k], value: formatNumber(counts[k]) }))} />
        <T v="small">Counted in {only ? 'days' : 'single prayers'}, up to today.</T>
      </View>
      <Section title="Calendar">
        <SalahCalendar range={range} onRange={setRange} only={only} />
      </Section>
      {only ? null : (
        <Section title="Each prayer">
          <View style={{ gap: 18 }}>
            {PRAYERS.map((p) => {
              const c = s.byPrayer[p.id];
              return (
                <View key={p.id} style={{ gap: 7 }}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 9 }}>
                    <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: prayerHue[p.id].solid }} />
                    <T v="h3" style={{ flex: 1 }}>
                      {p.name}
                    </T>
                    <T v="small">
                      {c.jamaah} in jama’ah, {c.alone} alone, {c.qada} as qada
                    </T>
                  </View>
                  <SplitBar
                    label={`${p.name}: ${order.map((k) => `${names[k]} ${c[k]}`).join(', ')}`}
                    parts={order.map((k) => ({ key: k, value: c[k], color: statusColor[k] }))}
                  />
                </View>
              );
            })}
          </View>
        </Section>
      )}
      <SalahDayList range={range} />
    </Screen>
  );
}

function SalahDayList({ range }: { range: Range }) {
  const table = useTable('salah');
  const [open, setOpen] = useState<DateStr | null>(null);
  const [shown, setShown] = useState(14);
  const days = useMemo(() => groupByDate(inRange(Object.values(table), range)), [table, range]);
  if (!days.length) return null;
  return (
    <Section title="Recorded days" gap={4}>
      <List>
        {days.slice(0, shown).map(([date, recs]) => (
          <Row
            key={date}
            left={<DayRing day={Object.fromEntries(recs.map((r) => [r.prayer, r.status]))} size={34} />}
            title={relativeDay(date)}
            note={`${recs.length} of 5 recorded, ${recs.filter((r) => r.status !== 'missed').length} prayed`}
            onPress={() => setOpen(date)}
          />
        ))}
      </List>
      {days.length > shown ? <Button kind="secondary" label="Show more" onPress={() => setShown(shown + 30)} /> : null}
      <SalahDaySheet date={open} onClose={() => setOpen(null)} />
    </Section>
  );
}

function QuranDetails({ type }: { type: 'read' | 'listen' }) {
  const [range, setRange] = useRange('deen');
  const weekStart = useWeekStart();
  const router = useRouter();
  const [day, setDay] = useState<DateStr | null>(null);
  const entries = useQuranEntries(type);
  const items = useMemo(() => inRange(entries, range), [entries, range]);
  const h = type === 'read' ? hue.reading : hue.listening;
  const byDay = useMemo(
    () => new Map(groupByDate(entries).map(([d, l]) => [d, l.reduce((n, e) => n + e.minutes, 0)])),
    [entries]
  );
  const max = Math.max(1, ...items.map((i) => byDay.get(i.date) ?? 0));
  const total = items.reduce((n, e) => n + e.minutes, 0);
  const days = new Set(items.map((i) => i.date)).size;
  const buckets = bucketsFor(range, weekStart);
  const word = type === 'read' ? 'reading' : 'listening';
  return (
    <Screen
      title={type === 'read' ? 'Qur’an reading' : 'Qur’an listening'}
      back="/deen"
      right={<Button size="s" label="Record" icon="plus" onPress={() => router.push('/deen/quran')} />}>
      <RangePicker range={range} onChange={setRange} />
      <View style={{ gap: 4 }}>
        <T v="figure">{items.length ? formatMinutes(total) : 'Not recorded'}</T>
        <T>
          {items.length
            ? `You recorded ${word} time on ${plural(days, 'day')}. That is about ${formatMinutes(total / days)} on each of those days.`
            : `No ${word} time saved for these dates.`}
        </T>
      </View>
      {items.length ? (
        <BarChart
          name={`${word} minutes`}
          buckets={buckets}
          values={perBucket(items, (e) => e.minutes, buckets)}
          hue={h}
          unit="min"
        />
      ) : null}
      <Section title="Calendar">
        <RecordCalendar
          range={range}
          onRange={setRange}
          onDay={setDay}
          renderDay={(d, size) => <AmountDay value={byDay.get(d) ?? null} max={max} hue={h} size={size} />}
          dayColor={(d) => (byDay.has(d) ? h.solid : null)}
          describe={(d) => (byDay.has(d) ? formatMinutes(byDay.get(d)!) : 'Not recorded')}
        />
      </Section>
      {items.length ? (
        <Section title="Entries" gap={4}>
          <QuranEntryList items={items} />
        </Section>
      ) : null}
      <Sheet open={day != null} onClose={() => setDay(null)} title={day ? formatDate(day, { weekday: true }) : ''}>
        {day && byDay.has(day) ? <QuranEntryList items={entries.filter((e) => e.date === day)} /> : <T>Not recorded.</T>}
      </Sheet>
    </Screen>
  );
}

function TallyDetails({ type }: { type: TallyType }) {
  const w = TALLY[type];
  const [range, setRange] = useRange('deen');
  const weekStart = useWeekStart();
  const router = useRouter();
  const [day, setDay] = useState<DateStr | null>(null);
  const counts = useTallyCounts(type);
  const list = useTallyItems(type);
  const items = useMemo(() => inRange(counts, range), [counts, range]);
  const byDay = useMemo(() => new Map(groupByDate(counts).map(([d, l]) => [d, l.reduce((n, e) => n + e.count, 0)])), [counts]);
  const max = Math.max(1, ...items.map((i) => byDay.get(i.date) ?? 0));
  const total = items.reduce((n, e) => n + e.count, 0);
  const buckets = bucketsFor(range, weekStart);
  const nameOf = (id: string) => list.find((i) => i.id === id)?.name ?? 'Deleted item';
  return (
    <Screen
      title={`${w.title} records`}
      back="/deen"
      right={<Button size="s" label="Record" icon="plus" onPress={() => router.push(`/deen/${type}`)} />}>
      <RangePicker range={range} onChange={setRange} />
      <View style={{ gap: 4 }}>
        <T v="figure">{items.length ? formatNumber(total) : 'Not recorded'}</T>
        <T>
          {items.length
            ? `Counted on ${plural(new Set(items.map((i) => i.date)).size, 'day')}.`
            : 'Nothing counted for these dates.'}
        </T>
      </View>
      {items.length ? (
        <BarChart
          name={`${w.title} counts`}
          buckets={buckets}
          values={perBucket(items, (e) => e.count, buckets)}
          hue={w.hue}
          unit="times"
        />
      ) : null}
      {list.length ? (
        <Section title="By item" gap={4}>
          <List>
            {list.map((i) => {
              const mine = items.filter((c) => c.itemId === i.id);
              return (
                <Row
                  key={i.id}
                  title={i.name}
                  note={mine.length ? `On ${plural(mine.length, 'day')}` : 'Not recorded'}
                  value={mine.length ? formatNumber(mine.reduce((n, c) => n + c.count, 0)) : '–'}
                  onPress={() => router.push({ pathname: '/deen/item/[id]', params: { id: i.id } })}
                />
              );
            })}
          </List>
        </Section>
      ) : (
        <Empty icon={w.icon} hue={w.hue} title={`Your ${w.item} list is empty`} body={w.empty}>
          <Button label={`Add a ${w.item}`} icon="plus" onPress={() => router.push(`/deen/${type}`)} />
        </Empty>
      )}
      <Section title="Calendar">
        <RecordCalendar
          range={range}
          onRange={setRange}
          onDay={setDay}
          renderDay={(d, size) => <AmountDay value={byDay.get(d) ?? null} max={max} hue={w.hue} size={size} />}
          dayColor={(d) => (byDay.has(d) ? w.hue.solid : null)}
          describe={(d) => (byDay.has(d) ? plural(byDay.get(d)!, 'time') : 'Not recorded')}
        />
      </Section>
      <Sheet open={day != null} onClose={() => setDay(null)} title={day ? formatDate(day, { weekday: true }) : ''}>
        {day && byDay.has(day) ? (
          <List>
            {counts
              .filter((c) => c.date === day)
              .map((c) => (
                <Row
                  key={c.id}
                  title={nameOf(c.itemId)}
                  value={formatNumber(c.count)}
                  onPress={() => {
                    setDay(null);
                    router.push({ pathname: '/deen/item/[id]', params: { id: c.itemId, date: c.date } });
                  }}
                />
              ))}
          </List>
        ) : (
          <T>Not recorded.</T>
        )}
      </Sheet>
    </Screen>
  );
}

function CommitmentDetails() {
  const [range, setRange] = useRange('deen');
  const router = useRouter();
  const table = useTable('commitment');
  const c = useCommitments(range);
  const [day, setDay] = useState<DateStr | null>(null);
  const word = (k: CommitmentKey, d: DateStr) => {
    const r = table[commitmentId(k, d)];
    return !r ? 'Not recorded' : r.kept ? 'Kept' : 'Not kept';
  };
  const mark = (k: CommitmentKey, d: DateStr) => {
    const r = table[commitmentId(k, d)];
    return !r ? null : r.kept ? hue[k].solid : '#3A3A40';
  };
  return (
    <Screen
      title="Personal Commitments"
      back="/deen"
      right={<Button size="s" label="Record" icon="plus" onPress={() => router.push('/deen/commitments')} />}>
      <RangePicker range={range} onChange={setRange} />
      {COMMITMENTS.map(({ key, name }, i) => {
        const s = c[key];
        return (
          <View key={key} style={{ gap: 26 }}>
            {i > 0 ? <Divider /> : null}
            <Section title={name}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 20 }}>
                <Ring value={s.days ? s.kept / s.days : 0} size={112} stroke={11} hue={hue[key]}>
                  <T v="figure">{s.kept}</T>
                </Ring>
                <View style={{ flex: 1, gap: 4 }}>
                  <T v="h3">
                    Kept on {s.kept} of {plural(s.days, 'day')}
                  </T>
                  <T v="small">
                    Not kept on {plural(s.notKept, 'day')}. Not recorded on {plural(s.notRecorded, 'day')}.
                  </T>
                  <T v="small">
                    Current run: {plural(s.current, 'day')} in a row. All time: {plural(s.totalKept, 'day')} kept.
                  </T>
                </View>
              </View>
              <RecordCalendar
                range={range}
                onRange={setRange}
                onDay={setDay}
                renderDay={(d, size) => {
                  const m = mark(key, d);
                  return (
                    <View
                      style={{
                        width: size,
                        height: size,
                        borderRadius: size / 2,
                        backgroundColor: !m ? '#F5F5F7' : m === hue[key].solid ? hue[key].soft : '#FFFFFF',
                        borderWidth: m ? 2.5 : 0,
                        borderColor: m ?? 'transparent',
                      }}
                    />
                  );
                }}
                dayColor={(d) => mark(key, d)}
                describe={(d) => word(key, d)}
              />
              <Legend
                items={[
                  { label: 'Kept', color: hue[key].solid },
                  { label: 'Not kept', color: '#3A3A40' },
                  { label: 'Not recorded', color: '#DCDCE2' },
                ]}
              />
            </Section>
          </View>
        );
      })}
      <Sheet
        open={day != null}
        onClose={() => setDay(null)}
        title={day ? formatDate(day, { weekday: true }) : ''}
        footer={
          <Button
            label="Change my records"
            icon="pencil-simple"
            onPress={() => {
              setDay(null);
              router.push('/deen/commitments');
            }}
          />
        }>
        <List>{day ? COMMITMENTS.map(({ key, name }) => <Row key={key} title={name} value={word(key, day)} />) : []}</List>
      </Sheet>
    </Screen>
  );
}
