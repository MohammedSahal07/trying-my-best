import { useRouter, type Href } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { bucketsFor, daysSoFar, formatDate, today, type Range } from '@/core/dates';
import { perBucket } from '@/core/totals';
import { workoutMinutes } from '@/core/wellness';
import { useWeekStart } from '@/data/actions';
import { useDraft } from '@/data/draft';
import { AccountButton } from '@/features/AccountButton';
import { Macros } from '@/features/wellness/Macros';
import { useFoodIn, useFoodLog, useWorkouts, useWorkoutsIn } from '@/features/wellness/useWellness';
import { Button } from '@/ui/Button';
import { BarChart } from '@/ui/charts';
import { formatKm, formatMinutes, formatNumber, plural } from '@/ui/format';
import type { IconName } from '@/ui/Icon';
import { Photo } from '@/ui/Photo';
import { useLayout } from '@/ui/layout';
import { RangePicker, useRange } from '@/ui/RangePicker';
import { Ring } from '@/ui/Ring';
import { Badge, List, Row, Screen, Section } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { hue, radius, type Hue } from '@/ui/theme';

export default function WellnessDashboard() {
  const [range, setRange] = useRange('wellness');
  const { wide } = useLayout();
  return (
    <Screen title="My Wellness" subtitle={formatDate(today(), { weekday: true })} right={<AccountButton />} full>
      <RangePicker range={range} onChange={setRange} />
      <Circles range={range} />
      <View style={wide ? styles.columns : { gap: 34 }}>
        <View style={wide ? styles.column : { gap: 34 }}>
          <WorkoutNumbers range={range} />
        </View>
        <View style={wide ? styles.column : { gap: 34 }}>
          <FoodNumbers range={range} />
          <TimeChart range={range} />
        </View>
      </View>
      <Options />
    </Screen>
  );
}

function Circles({ range }: { range: Range }) {
  const { totals } = useWorkoutsIn(range);
  const food = useFoodIn(range);
  const days = daysSoFar(range);
  return (
    <View style={styles.circles}>
      <Circle
        art="dumbbell"
        label="Workout days"
        count={totals.days}
        days={days}
        note={totals.sessions ? plural(totals.sessions, 'workout') : 'Not recorded'}
        h={hue.workouts}
        href="/wellness/details/workouts"
        testID="ring-workouts"
      />
      <Circle
        art="green-salad"
        label="Food days"
        count={food.days}
        days={days}
        note={food.items.length ? plural(food.items.length, 'entry', 'entries') : 'Not recorded'}
        h={hue.food}
        href="/wellness/details/food"
        testID="ring-food"
      />
    </View>
  );
}

function Circle({
  art,
  label,
  count,
  days,
  note,
  h,
  href,
  testID,
}: {
  art: string;
  label: string;
  count: number;
  days: number;
  note: string;
  h: Hue;
  href: Href;
  testID: string;
}) {
  const router = useRouter();
  const { width } = useLayout();
  const size = Math.min(196, (width - 36 - 20) / 2);
  return (
    <Tap
      testID={testID}
      onPress={() => router.push(href)}
      aria-label={`${label}: ${count} of ${plural(days, 'day')}. ${note}. Open the records`}
      style={{ alignItems: 'center', gap: 12, flex: 1, maxWidth: 260 }}>
      <Ring value={days ? count / days : 0} size={size} stroke={Math.max(13, size * 0.085)} hue={h}>
        <Photo art={art} size={Math.round(size * 0.26)} round />
        <T v="hero" style={{ fontSize: size * 0.25, lineHeight: size * 0.3 }}>
          {count}
        </T>
        <T v="small">of {plural(days, 'day')}</T>
      </Ring>
      <View style={{ alignItems: 'center' }}>
        <T v="h3" center>
          {label}
        </T>
        <T v="small" center>
          {note}
        </T>
      </View>
    </Tap>
  );
}

function NumberRow({
  icon,
  h,
  title,
  value,
  note,
  href,
}: {
  icon: IconName;
  h: Hue;
  title: string;
  value: string | null;
  note?: string;
  href: Href;
}) {
  const router = useRouter();
  return (
    <Row
      left={<Badge icon={icon} hue={h} />}
      title={title}
      note={value == null ? 'Not recorded' : note}
      value={value ?? '–'}
      label={`${title}: ${value ?? 'Not recorded'}. Open the records`}
      onPress={() => router.push(href)}
    />
  );
}

function WorkoutNumbers({ range }: { range: Range }) {
  const { totals: t } = useWorkoutsIn(range);
  return (
    <Section title="Exercise" gap={4}>
      <List>
        <NumberRow
          icon="timer"
          h={hue.workouts}
          title="Exercise time"
          value={t.minutes.total == null ? null : formatMinutes(t.minutes.total)}
          href="/wellness/details/minutes"
        />
        <NumberRow
          icon="list-bullets"
          h={hue.workouts}
          title="Exercises logged"
          value={t.exercises ? formatNumber(t.exercises) : null}
          href="/wellness/details/exercises"
        />
        <NumberRow
          icon="repeat"
          h={hue.workouts}
          title="Sets and reps"
          value={t.sets.total == null ? null : plural(t.sets.total, 'set')}
          note={t.reps.total == null ? 'No reps entered' : plural(t.reps.total, 'rep')}
          href="/wellness/details/sets"
        />
        <NumberRow
          icon="footprints"
          h={hue.walking}
          title="Walking distance"
          value={t.walkingKm.total == null ? null : formatKm(t.walkingKm.total)}
          href="/wellness/details/walking"
        />
        <NumberRow
          icon="sneaker-move"
          h={hue.running}
          title="Running distance"
          value={t.runningKm.total == null ? null : formatKm(t.runningKm.total)}
          href="/wellness/details/running"
        />
        <NumberRow
          icon="fire"
          h={hue.workouts}
          title="Calories used"
          value={t.kcal.total == null ? null : `about ${formatNumber(t.kcal.total, 0)}`}
          note="Estimate, in kcal"
          href="/wellness/details/burned"
        />
      </List>
    </Section>
  );
}

function FoodNumbers({ range }: { range: Range }) {
  const router = useRouter();
  const { items, days, totals } = useFoodIn(range);
  const kcal = totals.kcal.total;
  return (
    <Section title="Food and nutrition">
      {items.length ? (
        <Tap
          squeeze={0.985}
          onPress={() => router.push('/wellness/details/calories')}
          aria-label="Calories and nutrition. Open the records"
          testID="nutrition"
          style={{ gap: 14 }}>
          <View>
            <T v="figure">{kcal == null ? 'No calorie data' : `${formatNumber(kcal, 0)} kcal`}</T>
            <T v="small">
              {kcal == null
                ? `From ${plural(items.length, 'entry', 'entries')}`
                : `From ${plural(items.length, 'entry', 'entries')}. About ${formatNumber(kcal / days, 0)} kcal a day on the ${plural(days, 'day')} you recorded.`}
            </T>
          </View>
          <Macros n={{ protein: totals.protein.total, carbs: totals.carbs.total, fat: totals.fat.total }} />
        </Tap>
      ) : (
        <T>No food or drinks recorded for these dates. The app does not count this as zero calories.</T>
      )}
    </Section>
  );
}

function TimeChart({ range }: { range: Range }) {
  const [type, setType] = useState<'time' | 'kcal'>('time');
  const weekStart = useWeekStart();
  const workouts = useWorkoutsIn(range).items.filter((w) => workoutMinutes(w) != null);
  const food = useFoodIn(range).items.filter((f) => f.totals.kcal != null);
  const buckets = bucketsFor(range, weekStart);
  const time = type === 'time';
  const any = time ? workouts.length : food.length;
  return (
    <Section title="Over time">
      <Segmented
        label="What to show"
        options={[
          { value: 'time', label: 'Exercise time' },
          { value: 'kcal', label: 'Calories eaten' },
        ]}
        value={type}
        onChange={setType}
      />
      {any ? (
        <BarChart
          key={type}
          name={time ? 'Exercise minutes' : 'Calories eaten'}
          buckets={buckets}
          values={
            time ? perBucket(workouts, (w) => workoutMinutes(w)!, buckets) : perBucket(food, (f) => f.totals.kcal!, buckets)
          }
          hue={time ? hue.workouts : hue.food}
          unit={time ? 'min' : 'kcal'}
        />
      ) : (
        <T>{time ? 'No exercise time recorded for these dates.' : 'No calories recorded for these dates.'}</T>
      )}
    </Section>
  );
}

function Options() {
  const router = useRouter();
  const { compact } = useLayout();
  const now = today();
  const workoutsToday = useWorkouts().filter((w) => w.date === now).length;
  const foodToday = useFoodLog().filter((f) => f.date === now).length;
  const draft = useDraft((s) => s.draft?.items.length);
  const tiles = [
    {
      label: 'Workouts',
      note: draft
        ? 'You have an unsaved workout'
        : workoutsToday
          ? `${plural(workoutsToday, 'workout')} today`
          : 'Log exercise and search the library',
      art: ['running-shoe', 'dumbbell', 'bicycle'],
      h: hue.workouts,
      href: '/wellness/workouts' as Href,
      action: 'Open workouts',
    },
    {
      label: 'Food',
      note: foodToday ? `${plural(foodToday, 'entry', 'entries')} today` : 'Log meals and search food and drinks',
      art: ['avocado', 'chapati', 'tea-milk'],
      h: hue.food,
      href: '/wellness/food' as Href,
      action: 'Open food',
    },
  ];
  return (
    <Section title="Open a section">
      <View style={{ flexDirection: compact ? 'column' : 'row', gap: 12 }}>
        {tiles.map((t) => (
          <Tap
            key={t.label}
            squeeze={0.985}
            testID={`open-${t.label.toLowerCase()}`}
            aria-label={`${t.label}. ${t.note}`}
            onPress={() => router.push(t.href)}
            style={[styles.tile, { backgroundColor: t.h.soft }, !compact && { flex: 1 }]}>
            <View style={{ flexDirection: 'row', gap: 12 }}>
              {t.art.map((a) => (
                <Photo key={a} art={a} size={56} />
              ))}
            </View>
            <View>
              <T v="h2" color={t.h.deep}>
                {t.label}
              </T>
              <T v="small" color={t.h.deep}>
                {t.note}
              </T>
            </View>
          </Tap>
        ))}
      </View>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Button
          label="Log a workout"
          icon="plus"
          style={{ flex: 1, paddingHorizontal: 12 }}
          onPress={() => router.push('/wellness/workouts/log')}
          testID="quick-workout"
        />
        <Button
          label="Add food"
          icon="plus"
          style={{ flex: 1, paddingHorizontal: 12 }}
          onPress={() => router.push('/wellness/food/library')}
          testID="quick-food"
        />
      </View>
    </Section>
  );
}

const styles = StyleSheet.create({
  columns: { flexDirection: 'row', gap: 64, alignItems: 'flex-start' },
  column: { flex: 1, gap: 38, minWidth: 0 },
  circles: { flexDirection: 'row', justifyContent: 'center', gap: 20, paddingVertical: 8 },
  tile: { borderRadius: radius.l, padding: 20, gap: 22 },
});
