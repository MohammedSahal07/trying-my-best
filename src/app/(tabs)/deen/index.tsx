import { useRouter, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { bucketsFor, formatDate, today, type Range } from '@/core/dates';
import { totalOutstanding } from '@/core/qada';
import { PRAYERS, salahDay } from '@/core/salah';
import { inRange, perBucket } from '@/core/totals';
import { useQada, useWeekStart } from '@/data/actions';
import { useTable } from '@/data/store';
import { AccountButton } from '@/features/AccountButton';
import { SalahCalendar } from '@/features/deen/SalahCalendar';
import {
  useCommitments,
  useQuranEntries,
  useQuranSummary,
  useSalahSummary,
  useTallyCounts,
  useTallyItems,
  useTallySummary,
} from '@/features/deen/useDeen';
import { Button } from '@/ui/Button';
import { BarChart } from '@/ui/charts';
import { formatMinutes, formatNumber, plural } from '@/ui/format';
import { Icon, type IconName } from '@/ui/Icon';
import { useLayout } from '@/ui/layout';
import { RangePicker, useRange } from '@/ui/RangePicker';
import { Ring, SkyRing } from '@/ui/Ring';
import { List, Row, Screen, Section } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { color, hue, prayerHue, radius, type Hue } from '@/ui/theme';

export default function DeenDashboard() {
  const [range, setRange] = useRange('deen');
  const { wide } = useLayout();
  return (
    <Screen title="My Deen" subtitle={formatDate(today(), { weekday: true })} right={<AccountButton />} full>
      <RangePicker range={range} onChange={setRange} />
      <View style={wide ? styles.columns : { gap: 34 }}>
        <View style={wide ? styles.column : { gap: 34 }}>
          <SalahHero range={range} />
          <Section title="Salah calendar">
            <SalahCalendar range={range} onRange={setRange} />
          </Section>
        </View>
        <View style={wide ? styles.column : { gap: 34 }}>
          <Circles range={range} />
          <QuranChart range={range} />
        </View>
      </View>
      <Features />
    </Screen>
  );
}

/** The signature of the app: five arcs, one per prayer, filling through the chosen period. */
function SalahHero({ range }: { range: Range }) {
  const router = useRouter();
  const s = useSalahSummary(range);
  const { width } = useLayout();
  const size = Math.min(292, width - 72);
  const prayed = PRAYERS.map((p) => s.byPrayer[p.id].alone + s.byPrayer[p.id].jamaah + s.byPrayer[p.id].qada);
  const gaps = s.days - s.recordedDays;
  const sentence = !s.days
    ? 'These dates have not started yet.'
    : !s.recordedDays
      ? 'No Salah recorded for these dates yet.'
      : [
          `You recorded all five prayers as prayed on ${s.fullDays} of ${plural(s.days, 'day')}.`,
          s.fullDaysWithQada && `${s.fullDaysWithQada} of those included a prayer prayed as qada.`,
          gaps && `${plural(gaps, 'day has', 'days have')} no record.`,
        ]
          .filter(Boolean)
          .join(' ');

  return (
    <View style={{ alignItems: 'center', gap: 20 }}>
      <Tap
        squeeze={0.985}
        testID="salah-ring"
        aria-label={`Salah. All five prayed on ${s.fullDays} of ${s.days} days. Open the records`}
        onPress={() => router.push('/deen/details/salah')}>
        <SkyRing size={size} stroke={20} values={prayed.map((n) => (s.days ? n / s.days : 0))}>
          <T v="hero">{s.fullDays}</T>
          <T v="label">of {plural(s.days, 'day')}</T>
          <T v="small" center>
            all five prayed
          </T>
        </SkyRing>
      </Tap>
      <View style={styles.prayers}>
        {PRAYERS.map((p, i) => (
          <Tap
            key={p.id}
            onPress={() => router.push({ pathname: '/deen/details/[metric]', params: { metric: 'salah', prayer: p.id } })}
            aria-label={`${p.name}: prayed on ${prayed[i]} of ${s.days} days. Open the records`}
            style={styles.prayer}>
            <Icon name={prayerHue[p.id].icon as IconName} size={24} color={prayerHue[p.id].solid} weight="fill" />
            <T v="small" color={color.body} numberOfLines={1}>
              {p.name}
            </T>
            <T v="label" tabular>
              {prayed[i]}/{s.days}
            </T>
          </Tap>
        ))}
      </View>
      <T center style={{ maxWidth: 440 }}>
        {sentence}
      </T>
      <Button label="Record today’s Salah" icon="check" onPress={() => router.push('/deen/salah')} testID="record-salah" />
    </View>
  );
}

function CircleRow({
  icon,
  label,
  main,
  note,
  value,
  h,
  href,
  delay,
  ring,
}: {
  icon: IconName;
  label: string;
  main: string;
  note: string;
  value: number;
  h: Hue;
  href: Href;
  delay: number;
  ring?: ReactNode;
}) {
  const router = useRouter();
  return (
    <Row
      onPress={() => router.push(href)}
      label={`${label}. ${main}. ${note}. Open the records`}
      title={label}
      note={note}
      value={main}
      left={
        ring ?? (
          <Ring value={value} size={66} stroke={7} hue={h} delay={delay}>
            <Icon name={icon} size={26} color={h.deep} weight="duotone" />
          </Ring>
        )
      }
    />
  );
}

function Circles({ range }: { range: Range }) {
  const reading = useQuranSummary('read', range);
  const listening = useQuranSummary('listen', range);
  const dhikr = useTallySummary('dhikr', range);
  const dua = useTallySummary('dua', range);
  const c = useCommitments(range);
  const share = (n: number, d: number) => (d ? n / d : 0);
  const recorded = (x: { daysRecorded: number; days: number }) =>
    x.daysRecorded ? `Recorded on ${x.daysRecorded} of ${plural(x.days, 'day')}` : 'Not recorded';
  const commitmentsRecorded = c.movies.kept + c.movies.notKept + c.songs.kept + c.songs.notKept > 0;

  return (
    <Section title="Your records" gap={4}>
      <List>
        <CircleRow
          icon="book-open-text"
          label="Qur’an reading"
          main={reading.daysRecorded ? formatMinutes(reading.total) : '–'}
          note={recorded(reading)}
          value={share(reading.daysRecorded, reading.days)}
          h={hue.reading}
          href="/deen/details/reading"
          delay={120}
        />
        <CircleRow
          icon="headphones"
          label="Qur’an listening"
          main={listening.daysRecorded ? formatMinutes(listening.total) : '–'}
          note={recorded(listening)}
          value={share(listening.daysRecorded, listening.days)}
          h={hue.listening}
          href="/deen/details/listening"
          delay={180}
        />
        <CircleRow
          icon="beads"
          label="Dhikr"
          main={dhikr.daysRecorded ? formatNumber(dhikr.total) : '–'}
          note={recorded(dhikr)}
          value={share(dhikr.daysRecorded, dhikr.days)}
          h={hue.dhikr}
          href="/deen/details/dhikr"
          delay={240}
        />
        <CircleRow
          icon="hand-heart"
          label="Du’a"
          main={dua.daysRecorded ? formatNumber(dua.total) : '–'}
          note={recorded(dua)}
          value={share(dua.daysRecorded, dua.days)}
          h={hue.dua}
          href="/deen/details/dua"
          delay={300}
        />
        <CircleRow
          icon="shield-check"
          label="Personal Commitments"
          main=""
          note={
            commitmentsRecorded
              ? `Avoided movies on ${plural(c.movies.kept, 'day')} and songs on ${plural(c.songs.kept, 'day')}, of ${c.days}`
              : 'Not recorded'
          }
          value={0}
          h={hue.commitments}
          href="/deen/details/commitments"
          delay={360}
          ring={
            <Ring value={share(c.movies.kept, c.days)} size={66} stroke={7} hue={hue.movies} delay={360}>
              <Ring value={share(c.songs.kept, c.days)} size={47} stroke={7} hue={hue.songs} delay={420}>
                <Icon name="shield-check" size={19} color={color.ink} weight="duotone" />
              </Ring>
            </Ring>
          }
        />
      </List>
    </Section>
  );
}

function QuranChart({ range }: { range: Range }) {
  const [type, setType] = useState<'read' | 'listen'>('read');
  const weekStart = useWeekStart();
  const entries = useQuranEntries(type);
  const buckets = bucketsFor(range, weekStart);
  const items = inRange(entries, range);
  return (
    <Section title="Qur’an time">
      <Segmented
        label="Reading or listening"
        options={[
          { value: 'read', label: 'Reading' },
          { value: 'listen', label: 'Listening' },
        ]}
        value={type}
        onChange={setType}
      />
      {items.length ? (
        <BarChart
          name={`Qur’an ${type === 'read' ? 'reading' : 'listening'} minutes`}
          buckets={buckets}
          values={perBucket(items, (e) => e.minutes, buckets)}
          hue={type === 'read' ? hue.reading : hue.listening}
          unit="min"
        />
      ) : (
        <T>No {type === 'read' ? 'reading' : 'listening'} time recorded for these dates.</T>
      )}
    </Section>
  );
}

function Features() {
  const router = useRouter();
  const { width } = useLayout();
  const now = today();
  const salah = useTable('salah');
  const quran = useQuranEntries('read').filter((e) => e.date === now);
  const commitments = useTable('commitment');
  const qada = totalOutstanding(useQada());
  const dhikrItems = useTallyItems('dhikr').length;
  const duaItems = useTallyItems('dua').length;
  const dhikrToday = useTallyCounts('dhikr').filter((c) => c.date === now).length;
  const duaToday = useTallyCounts('dua').filter((c) => c.date === now).length;
  const recordedToday = Object.keys(salahDay(salah, now)).length;
  const kept = Object.values(commitments).filter((c) => c.date === now).length;

  const tiles: { label: string; note: string; icon: IconName; h: Hue; href: Href }[] = [
    { label: 'Salah', note: `${recordedToday} of 5 recorded today`, icon: 'mosque', h: hue.salah, href: '/deen/salah' },
    {
      label: 'Qada',
      note: qada ? `${formatNumber(qada)} outstanding` : 'None outstanding',
      icon: 'clock-counter-clockwise',
      h: hue.qada,
      href: '/deen/qada',
    },
    {
      label: 'Qur’an',
      note: quran.length ? `${formatMinutes(quran.reduce((n, e) => n + e.minutes, 0))} read today` : 'Reading and listening time',
      icon: 'book-open-text',
      h: hue.reading,
      href: '/deen/quran',
    },
    {
      label: 'Dhikr',
      note: dhikrItems ? `${dhikrToday} of ${dhikrItems} counted today` : 'Add your own',
      icon: 'beads',
      h: hue.dhikr,
      href: '/deen/dhikr',
    },
    {
      label: 'Du’a',
      note: duaItems ? `${duaToday} of ${duaItems} counted today` : 'Add your own',
      icon: 'hand-heart',
      h: hue.dua,
      href: '/deen/dua',
    },
    {
      label: 'Personal Commitments',
      note: `${kept} of 2 recorded today`,
      icon: 'shield-check',
      h: hue.commitments,
      href: '/deen/commitments',
    },
  ];
  const across = width >= 760 ? 3 : 2;
  return (
    <Section title="Open a section">
      <View style={styles.tiles}>
        {tiles.map((t) => (
          <View key={t.label} style={{ width: `${100 / across}%`, padding: 5 }}>
            <Tap
              onPress={() => router.push(t.href)}
              style={[styles.tile, { backgroundColor: t.h.soft }]}
              aria-label={`${t.label}. ${t.note}`}>
              <Icon name={t.icon} size={34} color={t.h.deep} weight="duotone" />
              <View style={{ gap: 1 }}>
                <T v="h3" color={t.h.deep}>
                  {t.label}
                </T>
                <T v="small" color={t.h.deep}>
                  {t.note}
                </T>
              </View>
            </Tap>
          </View>
        ))}
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 64, alignItems: 'flex-start' },
  column: { flex: 1, gap: 38, minWidth: 0 },
  prayers: { flexDirection: 'row', alignSelf: 'stretch', maxWidth: 440, width: '100%', marginHorizontal: 'auto' },
  prayer: { flex: 1, alignItems: 'center', gap: 3, paddingVertical: 8, borderRadius: radius.m },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', margin: -5 },
  tile: { borderRadius: radius.l, padding: 18, minHeight: 138, justifyContent: 'space-between', gap: 14 },
});
