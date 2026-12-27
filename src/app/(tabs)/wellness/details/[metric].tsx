import { useLocalSearchParams, useRouter, type Href } from 'expo-router';
import { useMemo, useState, type ReactNode } from 'react';
import { View } from 'react-native';
import { bucketsFor, formatDate, type Range } from '@/core/dates';
import { groupByDate, inRange, NUTRIENTS, perBucket, totalNutrients } from '@/core/totals';
import type { DateStr, Nutrients } from '@/core/types';
import { itemReps, itemSets, workoutKcal, workoutMinutes, type WorkoutTotals } from '@/core/wellness';
import { useWeekStart } from '@/data/actions';
import { FoodList } from '@/features/wellness/FoodRow';
import { Macros } from '@/features/wellness/Macros';
import { ArtTile } from '@/features/wellness/Tile';
import { useFoodLog, useWorkouts, useWorkoutsIn, type FoodEntry, type Workout } from '@/features/wellness/useWellness';
import { WorkoutList } from '@/features/wellness/WorkoutList';
import { Button } from '@/ui/Button';
import { AmountDay, RecordCalendar } from '@/ui/calendar';
import { BarChart } from '@/ui/charts';
import { Chip } from '@/ui/Chip';
import { formatKm, formatMinutes, formatNumber, plural } from '@/ui/format';
import { RangePicker, useRange } from '@/ui/RangePicker';
import { List, Row, Screen, Section } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { T } from '@/ui/T';
import { hue, type Hue } from '@/ui/theme';

/** The records behind each circle and number on the My Wellness dashboard. */
export default function WellnessDetails() {
  const { metric } = useLocalSearchParams<{ metric: string }>();
  if (metric === 'food') return <FoodItems key={metric} />;
  if (metric === 'calories') return <Nutrition key={metric} />;
  return <WorkoutMetric key={metric} metric={metric in WORKOUT_METRICS ? metric : 'workouts'} />;
}

/** The parts every page here has: dates, a big number, a chart, a calendar and the entries of a chosen day. */
function Details<T extends { date: DateStr }>({
  title,
  record,
  h,
  unit,
  all,
  value,
  format,
  range,
  setRange,
  figure,
  sentence,
  filter,
  children,
  renderDay,
}: {
  title: string;
  record: Href;
  h: Hue;
  unit: string;
  all: T[];
  /** null when the entry has no such number. */
  value: (item: T) => number | null;
  format: (n: number) => string;
  range: Range;
  setRange: (r: Range) => void;
  figure: string;
  sentence: string;
  filter?: ReactNode;
  children: ReactNode;
  renderDay: (items: T[]) => ReactNode;
}) {
  const router = useRouter();
  const weekStart = useWeekStart();
  const [day, setDay] = useState<DateStr | null>(null);
  const known = all.filter((i) => value(i) != null);
  const items = inRange(known, range);
  const byDay = new Map(groupByDate(known).map(([d, l]) => [d, l.reduce((n, i) => n + value(i)!, 0)]));
  const recorded = new Set(all.map((i) => i.date));
  const max = Math.max(1, ...items.map((i) => byDay.get(i.date) ?? 0));
  const buckets = bucketsFor(range, weekStart);
  const ofDay = day ? all.filter((i) => i.date === day) : [];
  return (
    <Screen
      title={title}
      back="/wellness"
      right={<Button size="s" label="Record" icon="plus" onPress={() => router.push(record)} />}>
      <RangePicker range={range} onChange={setRange} withDay />
      {filter}
      <View style={{ gap: 4 }}>
        <T v="figure">{figure}</T>
        <T>{sentence}</T>
      </View>
      {items.length && range.mode !== 'day' ? (
        <BarChart name={title} buckets={buckets} values={perBucket(items, (i) => value(i)!, buckets)} hue={h} unit={unit} />
      ) : null}
      <Section title="Calendar">
        <RecordCalendar
          range={range}
          onRange={setRange}
          onDay={setDay}
          renderDay={(d, size) => <AmountDay value={byDay.get(d) ?? null} max={max} hue={h} size={size} />}
          dayColor={(d) => (byDay.has(d) ? h.solid : null)}
          describe={(d) =>
            byDay.has(d) ? format(byDay.get(d)!) : recorded.has(d) ? `Recorded, without ${unit}` : 'Not recorded'
          }
        />
      </Section>
      {children}
      <Sheet open={day != null} onClose={() => setDay(null)} title={day ? formatDate(day, { weekday: true }) : ''}>
        {ofDay.length ? renderDay(ofDay) : <T>Not recorded.</T>}
      </Sheet>
    </Screen>
  );
}

/* ---------- Workouts ---------- */

const addUp = (w: Workout, f: (i: Workout['items'][number]) => number | undefined): number | null => {
  const v = w.items.map(f).filter((n): n is number => n != null);
  return v.length ? v.reduce((a, b) => a + b, 0) : null;
};
const days = (t: WorkoutTotals) => plural(t.days, 'day');

const WORKOUT_METRICS: Record<
  string,
  {
    title: string;
    h: Hue;
    unit: string;
    value: (w: Workout) => number | null;
    format: (n: number) => string;
    figure: (t: WorkoutTotals) => string | null;
    sentence: (t: WorkoutTotals) => string;
    missing: string;
  }
> = {
  workouts: {
    title: 'Workout days',
    h: hue.workouts,
    unit: 'workouts',
    value: () => 1,
    format: (n) => plural(n, 'workout'),
    figure: (t) => (t.days ? days(t) : null),
    sentence: (t) => `${plural(t.sessions, 'workout')} saved on ${days(t)}.`,
    missing: 'No workouts saved for these dates.',
  },
  minutes: {
    title: 'Exercise time',
    h: hue.workouts,
    unit: 'min',
    value: workoutMinutes,
    format: formatMinutes,
    figure: (t) => (t.minutes.total == null ? null : formatMinutes(t.minutes.total)),
    sentence: (t) =>
      `From ${plural(t.minutes.entries, 'workout')}, about ${formatMinutes(t.minutes.total! / t.minutes.entries)} each.${t.sessions > t.minutes.entries ? ` ${plural(t.sessions - t.minutes.entries, 'workout has', 'workouts have')} no time entered.` : ''}`,
    missing: 'No exercise time saved for these dates.',
  },
  exercises: {
    title: 'Exercises logged',
    h: hue.workouts,
    unit: 'exercises',
    value: (w) => w.items.length,
    format: (n) => plural(n, 'exercise'),
    figure: (t) => (t.exercises ? plural(t.exercises, 'exercise') : null),
    sentence: (t) => `Logged in ${plural(t.sessions, 'workout')} on ${days(t)}.`,
    missing: 'No exercises saved for these dates.',
  },
  sets: {
    title: 'Sets and reps',
    h: hue.workouts,
    unit: 'sets',
    value: (w) => addUp(w, itemSets),
    format: (n) => plural(n, 'set'),
    figure: (t) => (t.sets.total == null ? null : plural(t.sets.total, 'set')),
    sentence: (t) => (t.reps.total == null ? 'No reps were entered.' : `${plural(t.reps.total, 'rep')} in total.`),
    missing: 'No sets saved for these dates.',
  },
  walking: {
    title: 'Walking distance',
    h: hue.walking,
    unit: 'km',
    value: (w) => addUp(w, (i) => (i.group === 'walking' ? i.distanceKm : undefined)),
    format: formatKm,
    figure: (t) => (t.walkingKm.total == null ? null : formatKm(t.walkingKm.total)),
    sentence: (t) => `From ${plural(t.walkingKm.entries, 'walk')} with a distance.`,
    missing: 'No walking distance saved for these dates.',
  },
  running: {
    title: 'Running distance',
    h: hue.running,
    unit: 'km',
    value: (w) => addUp(w, (i) => (i.group === 'running' ? i.distanceKm : undefined)),
    format: formatKm,
    figure: (t) => (t.runningKm.total == null ? null : formatKm(t.runningKm.total)),
    sentence: (t) => `From ${plural(t.runningKm.entries, 'run')} with a distance.`,
    missing: 'No running distance saved for these dates.',
  },
  burned: {
    title: 'Calories used (estimate)',
    h: hue.workouts,
    unit: 'kcal',
    value: workoutKcal,
    format: (n) => `about ${formatNumber(n, 0)} kcal`,
    figure: (t) => (t.kcal.total == null ? null : `About ${formatNumber(t.kcal.total, 0)} kcal`),
    sentence: (t) =>
      `Estimated for ${plural(t.kcal.entries, 'exercise')} of ${formatNumber(t.exercises)}, from your body weight, your time and published average values. Your real number can be quite different.`,
    missing: 'There is no estimate for these dates. An estimate needs your body weight and the exercise time.',
  },
};

function WorkoutMetric({ metric }: { metric: string }) {
  const m = WORKOUT_METRICS[metric];
  const [range, setRange] = useRange('wellness');
  const all = useWorkouts();
  const { items, totals } = useWorkoutsIn(range);
  const figure = m.figure(totals);
  const shown = items.filter((w) => m.value(w) != null);
  return (
    <Details
      title={m.title}
      record="/wellness/workouts"
      h={m.h}
      unit={m.unit}
      all={all}
      value={m.value}
      format={m.format}
      range={range}
      setRange={setRange}
      figure={figure ?? 'Not recorded'}
      sentence={figure ? m.sentence(totals) : m.missing}
      renderDay={(list) => <WorkoutList items={list} />}>
      {metric === 'exercises' || metric === 'sets' ? <ByExercise items={shown} sets={metric === 'sets'} /> : null}
      {shown.length ? (
        <Section title="Workouts" gap={4}>
          <WorkoutList items={shown} />
        </Section>
      ) : null}
    </Details>
  );
}

function ByExercise({ items, sets }: { items: Workout[]; sets: boolean }) {
  const [shown, setShown] = useState(8);
  const rows = useMemo(() => {
    const map = new Map<string, { name: string; art: string; times: number; sets: number; reps: number }>();
    for (const i of items.flatMap((w) => w.items)) {
      if (sets && !i.sets?.length) continue;
      const row = map.get(i.exerciseId) ?? { name: i.name, art: i.art, times: 0, sets: 0, reps: 0 };
      row.times++;
      row.sets += itemSets(i) ?? 0;
      row.reps += itemReps(i) ?? 0;
      map.set(i.exerciseId, row);
    }
    return [...map.values()].sort((a, b) => (sets ? b.sets - a.sets : b.times - a.times));
  }, [items, sets]);
  if (!rows.length) return null;
  return (
    <Section title="By exercise" gap={4}>
      <List>
        {rows.slice(0, shown).map((r) => (
          <Row
            key={r.name}
            left={<ArtTile art={r.art} size={42} />}
            title={r.name}
            value={sets ? plural(r.sets, 'set') : plural(r.times, 'time')}
            note={sets ? (r.reps ? plural(r.reps, 'rep') : undefined) : r.sets ? plural(r.sets, 'set') : undefined}
          />
        ))}
      </List>
      {rows.length > shown ? <Button kind="secondary" label="Show more" onPress={() => setShown(shown + 30)} /> : null}
    </Section>
  );
}

/* ---------- Food ---------- */

function FoodItems() {
  const [range, setRange] = useRange('wellness');
  const all = useFoodLog();
  const items = useMemo(() => inRange(all, range), [all, range]);
  const n = new Set(items.map((i) => i.date)).size;
  const drinks = items.filter((i) => i.meal === 'drink').length;
  const rows = useMemo(() => {
    const map = new Map<string, { name: string; art: string; times: number }>();
    for (const i of items) {
      const row = map.get(i.foodId) ?? { name: i.name, art: i.art, times: 0 };
      row.times++;
      map.set(i.foodId, row);
    }
    return [...map.values()].sort((a, b) => b.times - a.times).slice(0, 8);
  }, [items]);
  return (
    <Details
      title="Food and drinks logged"
      record="/wellness/food"
      h={hue.food}
      unit="entries"
      all={all}
      value={() => 1}
      format={(v) => plural(v, 'entry', 'entries')}
      range={range}
      setRange={setRange}
      figure={items.length ? plural(items.length, 'entry', 'entries') : 'Not recorded'}
      sentence={
        items.length
          ? `Saved on ${plural(n, 'day')}. ${plural(drinks, 'was', 'were')} in Drinks.`
          : 'No food or drinks saved for these dates.'
      }
      renderDay={(list: FoodEntry[]) => <FoodList items={list} showMeal />}>
      {rows.length ? (
        <Section title="Logged most often" gap={4}>
          <List>
            {rows.map((r) => (
              <Row key={r.name} left={<ArtTile art={r.art} size={42} />} title={r.name} value={plural(r.times, 'time')} />
            ))}
          </List>
        </Section>
      ) : null}
      {items.length ? (
        <Section title="Entries" gap={4}>
          <FoodList items={items} showDate showMeal />
        </Section>
      ) : null}
    </Details>
  );
}

function Nutrition() {
  const [range, setRange] = useRange('wellness');
  const [key, setKey] = useState<keyof Nutrients>('kcal');
  const all = useFoodLog();
  const items = useMemo(() => inRange(all, range), [all, range]);
  const n = new Set(items.map((i) => i.date)).size;
  const totals = totalNutrients(items.map((i) => i.totals));
  const { label, unit } = NUTRIENTS.find((x) => x.key === key)!;
  const round = key === 'kcal' ? 0 : 1;
  const show = (v: number) => `${formatNumber(v, round)} ${unit}`;
  const t = totals[key];
  const daysKnown = new Set(items.filter((i) => i.totals[key] != null).map((i) => i.date)).size;
  const gaps = t.entries - t.known;
  return (
    <Details
      title="Calories and nutrition"
      record="/wellness/food"
      h={hue.food}
      unit={unit}
      all={all}
      value={(f) => f.totals[key]}
      format={show}
      range={range}
      setRange={setRange}
      filter={
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} role="radiogroup" aria-label="Show">
          {NUTRIENTS.map((x) => (
            <Chip key={x.key} role="radio" label={x.label} on={x.key === key} onPress={() => setKey(x.key)} />
          ))}
        </View>
      }
      figure={!items.length ? 'Not recorded' : t.total == null ? 'No data' : show(t.total)}
      sentence={
        !items.length
          ? 'No food or drinks saved for these dates. That is not the same as zero calories.'
          : t.total == null
            ? `None of these entries has a value for ${label.toLowerCase()}.`
            : [
                daysKnown > 1
                  ? `About ${show(t.total / daysKnown)} a day on the ${daysKnown} days you recorded.`
                  : 'Recorded on 1 day.',
                gaps
                  ? `${plural(gaps, 'entry has', 'entries have')} no value for ${label.toLowerCase()}, so the real total is higher.`
                  : '',
              ].join(' ')
      }
      renderDay={(list: FoodEntry[]) => <FoodList items={list} showMeal />}>
      {items.length ? (
        <>
          <Section title="Totals for these dates">
            <Macros n={{ protein: totals.protein.total, carbs: totals.carbs.total, fat: totals.fat.total }} />
            <List>
              {NUTRIENTS.map((x) => (
                <View key={x.key} style={{ flexDirection: 'row', alignItems: 'baseline', paddingVertical: 10, gap: 12 }}>
                  <T style={{ flex: 1 }}>{x.label}</T>
                  {totals[x.key].total == null ? (
                    <T v="small">No data</T>
                  ) : (
                    <>
                      {n > 1 ? (
                        <T v="small">{`${formatNumber(totals[x.key].total! / n, x.key === 'kcal' ? 0 : 1)} ${x.unit} a day`}</T>
                      ) : null}
                      <T v="label" tabular style={{ minWidth: 92, textAlign: 'right' }}>
                        {`${formatNumber(totals[x.key].total!, x.key === 'kcal' ? 0 : 1)} ${x.unit}`}
                      </T>
                    </>
                  )}
                </View>
              ))}
            </List>
            <T v="small">Daily numbers use only the {plural(n, 'day')} with entries.</T>
          </Section>
          <Section title="Entries" gap={4}>
            <FoodList items={items} showDate showMeal />
          </Section>
        </>
      ) : null}
    </Details>
  );
}
