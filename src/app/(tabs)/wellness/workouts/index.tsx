import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { bucketsFor, rangeFor, today, type Range } from '@/core/dates';
import { perBucket } from '@/core/totals';
import { workoutMinutes } from '@/core/wellness';
import { useWeekStart } from '@/data/actions';
import { clearDraft, startDraft, useDraft } from '@/data/draft';
import { useWorkouts, useWorkoutsIn } from '@/features/wellness/useWellness';
import { WorkoutList } from '@/features/wellness/WorkoutList';
import { Button } from '@/ui/Button';
import { BarChart } from '@/ui/charts';
import { toast } from '@/ui/feedback';
import { formatMinutes, plural } from '@/ui/format';
import { RangePicker } from '@/ui/RangePicker';
import { Empty, Note, Screen, Section } from '@/ui/Screen';
import { T } from '@/ui/T';
import { color, hue } from '@/ui/theme';

export default function Workouts() {
  const router = useRouter();
  const draft = useDraft((s) => s.draft);
  const waiting = draft && draft.items.length > 0;
  return (
    <Screen
      title="Workouts"
      back="/wellness"
      right={
        <Button
          kind="secondary"
          size="s"
          label="Progress"
          icon="calendar-dots"
          onPress={() => router.push('/wellness/details/workouts')}
        />
      }>
      <View style={{ gap: 10 }}>
        {waiting ? (
          <Note icon="note-pencil">
            <T v="small" color={color.body}>
              You have an unsaved workout with {plural(draft.items.length, 'exercise')}.
            </T>
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button size="s" label="Continue" onPress={() => router.push('/wellness/workouts/log')} />
              <Button
                size="s"
                kind="secondary"
                label="Remove"
                onPress={() => {
                  clearDraft();
                  toast('Unsaved workout removed.', { label: 'Undo', run: () => useDraft.setState({ draft }) });
                }}
              />
            </View>
          </Note>
        ) : (
          <Button
            label="Log a workout"
            icon="plus"
            testID="log-workout"
            onPress={() => {
              startDraft();
              router.push('/wellness/workouts/log');
            }}
          />
        )}
        <Button
          kind="secondary"
          label="Exercise library"
          icon="magnifying-glass"
          onPress={() => router.push('/wellness/workouts/library')}
          testID="open-library"
        />
      </View>
      <Log />
    </Screen>
  );
}

function Log() {
  const weekStart = useWeekStart();
  const [range, setRange] = useState<Range>(() => rangeFor('week', today(), weekStart));
  const any = useWorkouts().length > 0;
  const { items, totals } = useWorkoutsIn(range);
  const timed = items.filter((w) => workoutMinutes(w) != null);
  const buckets = bucketsFor(range, weekStart);
  if (!any) {
    return (
      <Empty
        icon="barbell"
        hue={hue.workouts}
        title="No workouts yet"
        body="Log your first one above. A walk counts too, and you can add past dates."
      />
    );
  }
  return (
    <Section title="Your workouts">
      <RangePicker range={range} onChange={setRange} withDay />
      <View style={{ gap: 2 }}>
        <T v="figure">{items.length ? plural(items.length, 'workout') : 'Not recorded'}</T>
        <T v="small">
          {items.length
            ? totals.minutes.total != null
              ? `${formatMinutes(totals.minutes.total)} of exercise on ${plural(totals.days, 'day')}`
              : `On ${plural(totals.days, 'day')}. No time was entered.`
            : 'No workouts saved for these dates.'}
        </T>
      </View>
      {timed.length && range.mode !== 'day' ? (
        <BarChart
          name="Exercise minutes"
          buckets={buckets}
          values={perBucket(timed, (w) => workoutMinutes(w)!, buckets)}
          hue={hue.workouts}
          unit="min"
        />
      ) : null}
      <WorkoutList items={items} />
    </Section>
  );
}
