import { useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { FadeIn, FadeOut, LinearTransition, ReduceMotion } from 'react-native-reanimated';
import { metFromPace, pace } from '@/core/calories';
import { today } from '@/core/dates';
import type { Effort, WorkoutItem } from '@/core/types';
import { withEstimates, workoutKcal } from '@/core/wellness';
import { saveWorkout, useProfile } from '@/data/actions';
import { changeDraft, changeItem, clearDraft, startDraft, useDraft, type DraftItem } from '@/data/draft';
import { ArtTile } from '@/features/wellness/Tile';
import { WeightSheet } from '@/features/wellness/WeightSheet';
import { groupLabel, usesSets } from '@/library/exercises';
import { Button, IconButton } from '@/ui/Button';
import { DateField } from '@/ui/DatePicker';
import { confirm, toast } from '@/ui/feedback';
import { Labelled, NumberField, readNumber, TextField } from '@/ui/Field';
import { formatMinutes, formatNumber } from '@/ui/format';
import { Empty, Note, Screen, Section } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';
import { color, hue, radius } from '@/ui/theme';

const DAY_MINUTES = 1440;
const positive = (t: string) => readNumber(t) || undefined;

const toItem = (d: DraftItem): WorkoutItem => {
  const sets = d.sets.map((s) => ({
    ...(positive(s.reps) && { reps: positive(s.reps) }),
    ...(positive(s.kg) && { weightKg: positive(s.kg) }),
  }));
  // One untouched empty set only means the user did not fill it in.
  const entered = sets.length > 1 || sets.some((s) => s.reps || s.weightKg) ? sets : undefined;
  return {
    exerciseId: d.exerciseId,
    name: d.name,
    group: d.group,
    art: d.art,
    ...(d.met && { met: d.met }),
    ...(positive(d.minutes) && { minutes: positive(d.minutes) }),
    ...(d.distance && positive(d.km) && { distanceKm: positive(d.km) }),
    ...(entered && { sets: entered }),
    effort: d.effort,
  };
};

export default function LogWorkout() {
  const router = useRouter();
  const draft = useDraft((s) => s.draft);
  const { weightKg } = useProfile();
  const [weight, setWeight] = useState(false);

  // Opened straight from a link or after a reload: begin an empty workout.
  useEffect(() => {
    if (!useDraft.getState().draft) startDraft();
  }, []);
  if (!draft) return null;

  const own = draft.items.reduce((n, i) => n + (positive(i.minutes) ?? 0), 0);
  const total = positive(draft.minutes);
  const tooShort = total != null && total < own;
  const tooLong = Math.max(total ?? 0, own) > DAY_MINUTES;
  const items = withEstimates({ items: draft.items.map(toItem), minutes: total }, weightKg);
  const kcal = workoutKcal({ items });
  const hasTime = own > 0 || total != null;

  const leave = () => (router.canGoBack() ? router.back() : router.replace('/wellness/workouts'));
  const save = () => {
    const undo = saveWorkout(
      { date: draft.date, items, ...(total && { minutes: total }), ...(draft.notes.trim() && { notes: draft.notes.trim() }) },
      draft.editing ?? undefined
    );
    const editing = draft.editing != null;
    clearDraft();
    if (editing) leave();
    else router.dismissTo('/wellness/workouts');
    toast(editing ? 'Workout changed.' : 'Workout saved.', { label: 'Undo', run: undo });
  };

  return (
    <Screen
      title={draft.editing ? 'Edit workout' : 'Log a workout'}
      back="/wellness/workouts"
      right={
        draft.items.length || draft.editing ? (
          <Button
            kind="quiet"
            size="s"
            label={draft.editing ? 'Cancel changes' : 'Start again'}
            onPress={() =>
              draft.editing
                ? (clearDraft(), leave())
                : confirm({
                    title: 'Remove this workout?',
                    body: 'Everything you entered on this page will be removed. Saved workouts are not affected.',
                    confirm: 'Remove',
                    danger: true,
                    run: () => startDraft(),
                  })
            }
          />
        ) : null
      }
      footer={
        draft.items.length ? (
          <Button
            label={draft.editing ? 'Save changes' : 'Save workout'}
            onPress={save}
            disabled={tooShort || tooLong}
            testID="save-workout"
          />
        ) : undefined
      }>
      <DateField label="Date" value={draft.date} onChange={(date) => changeDraft({ date })} max={today()} />

      {draft.items.length ? (
        <Section title="Exercises">
          <View style={{ gap: 14 }}>
            {draft.items.map((item, i) => (
              <Animated.View
                key={item.key}
                entering={FadeIn.duration(220).reduceMotion(ReduceMotion.System)}
                exiting={FadeOut.duration(140).reduceMotion(ReduceMotion.System)}
                layout={LinearTransition.duration(220).reduceMotion(ReduceMotion.System)}>
                <ItemCard item={item} kcal={items[i].kcalEstimate} />
              </Animated.View>
            ))}
          </View>
          <Button
            kind="secondary"
            icon="plus"
            label="Add another exercise"
            onPress={() => router.push('/wellness/workouts/library?pick=1')}
            testID="add-exercise"
          />
        </Section>
      ) : (
        <Empty
          icon="barbell"
          hue={hue.workouts}
          title="What did you do?"
          body="Choose from the library, or add your own exercise.">
          <Button
            icon="plus"
            label="Add an exercise"
            onPress={() => router.push('/wellness/workouts/library?pick=1')}
            testID="add-exercise"
          />
        </Empty>
      )}

      {draft.items.length ? (
        <>
          <NumberField
            label="Total time"
            value={draft.minutes}
            onChange={(t) => changeDraft({ minutes: t.slice(0, 4) })}
            unit="min"
            steps={5}
            placeholder={own ? formatNumber(own) : '0'}
            testID="total-minutes"
            hint={
              own
                ? `Your exercises add up to ${formatMinutes(own)}. Fill this in only if the whole workout took longer.`
                : 'Optional. The time for the whole workout.'
            }
            error={
              tooShort
                ? `This is shorter than your exercises, which add up to ${formatMinutes(own)}.`
                : tooLong
                  ? 'A day has 1,440 minutes.'
                  : null
            }
          />
          <TextField
            label="Notes"
            value={draft.notes}
            onChangeText={(notes) => changeDraft({ notes })}
            multiline
            maxLength={1000}
            placeholder="Only you can see this"
            testID="workout-notes"
          />
          {kcal != null ? (
            <Note icon="fire">
              <T v="label">About {formatNumber(kcal, 0)} kcal used</T>
              <T v="small">
                An estimate from your weight ({formatNumber(weightKg!)} kg), your time and published average values. Your real
                number can be quite different.
              </T>
              <Button
                size="s"
                kind="secondary"
                label="Change my weight"
                onPress={() => setWeight(true)}
                style={{ alignSelf: 'flex-start' }}
              />
            </Note>
          ) : !weightKg && hasTime ? (
            <Note icon="fire">
              <T v="small" color={color.body}>
                Add your body weight to see an estimate of the calories used. This is optional.
              </T>
              <Button
                size="s"
                kind="secondary"
                label="Add my weight"
                onPress={() => setWeight(true)}
                style={{ alignSelf: 'flex-start' }}
                testID="add-weight"
              />
            </Note>
          ) : null}
        </>
      ) : null}
      <WeightSheet open={weight} onClose={() => setWeight(false)} />
    </Screen>
  );
}

const EFFORTS: { value: Effort; label: string }[] = [
  { value: 'light', label: 'Light' },
  { value: 'moderate', label: 'Medium' },
  { value: 'vigorous', label: 'Hard' },
];

function ItemCard({ item, kcal }: { item: DraftItem; kcal?: number }) {
  const set = (patch: Partial<DraftItem>) => changeItem(item.key, patch);
  const minutes = positive(item.minutes);
  const km = positive(item.km);
  const p = item.group === 'walking' || item.group === 'running' ? pace(km, minutes) : null;
  const fromPace = metFromPace(item.group, km, minutes) != null;
  const levels = EFFORTS.filter((e) => item.met?.[e.value] != null);
  const wantsSets = usesSets(item.group);
  const changeSet = (i: number, patch: Partial<DraftItem['sets'][number]>) =>
    set({ sets: item.sets.map((s, n) => (n === i ? { ...s, ...patch } : s)) });

  return (
    <View style={styles.card}>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
        <ArtTile art={item.art} />
        <View style={{ flex: 1 }}>
          <T v="h3">{item.name}</T>
          <T v="small">{groupLabel(item.group)}</T>
        </View>
        <IconButton
          icon="trash"
          label={`Remove ${item.name}`}
          onPress={() => {
            const before = useDraft.getState().draft;
            changeItem(item.key, null);
            toast(`${item.name} removed.`, { label: 'Undo', run: () => changeDraft({ items: before!.items }) });
          }}
        />
      </View>

      {item.sets.length ? (
        <View style={{ gap: 8 }}>
          <View style={styles.setRow}>
            <T v="small" style={styles.setNo}>
              Set
            </T>
            <T v="small" center style={{ flex: 1 }}>
              Reps
            </T>
            <T v="small" center style={{ flex: 1 }}>
              Weight (kg)
            </T>
            <View style={{ width: 36 }} />
          </View>
          {item.sets.map((s, i) => (
            <View key={i} style={styles.setRow}>
              <T v="h3" tabular style={styles.setNo}>
                {i + 1}
              </T>
              <View style={{ flex: 1 }}>
                <NumberField
                  hideLabel
                  label={`${item.name}, set ${i + 1}, reps`}
                  value={s.reps}
                  onChange={(reps) => changeSet(i, { reps: reps.slice(0, 4) })}
                  testID={`reps-${i}`}
                  placeholder="–"
                />
              </View>
              <View style={{ flex: 1 }}>
                <NumberField
                  hideLabel
                  decimal
                  label={`${item.name}, set ${i + 1}, weight in kilograms`}
                  value={s.kg}
                  onChange={(kg) => changeSet(i, { kg })}
                  testID={`kg-${i}`}
                  placeholder="–"
                />
              </View>
              <IconButton
                icon="x"
                size={36}
                iconSize={16}
                label={`Remove set ${i + 1}`}
                onPress={() => set({ sets: item.sets.filter((_, n) => n !== i) })}
              />
            </View>
          ))}
        </View>
      ) : null}
      <View style={{ flexDirection: 'row' }}>
        <Button
          kind="secondary"
          size="s"
          icon="plus"
          label={item.sets.length ? 'Add a set' : 'Add sets and reps'}
          testID="add-set"
          onPress={() =>
            set({ sets: [...item.sets, item.sets.length ? { ...item.sets[item.sets.length - 1] } : { reps: '', kg: '' }] })
          }
        />
      </View>

      <View style={{ flexDirection: 'row', gap: 12 }}>
        <View style={{ flex: 1 }}>
          <NumberField
            label={wantsSets ? 'Time (optional)' : 'Time'}
            value={item.minutes}
            onChange={(t) => set({ minutes: t.slice(0, 4) })}
            unit="min"
            testID="item-minutes"
          />
        </View>
        {item.distance ? (
          <View style={{ flex: 1 }}>
            <NumberField label="Distance" decimal value={item.km} onChange={(t) => set({ km: t })} unit="km" testID="item-km" />
          </View>
        ) : null}
      </View>
      {p ? <T v="small">Average pace: {p} per km</T> : null}
      {levels.length > 1 && !fromPace ? (
        <Labelled label="Effort" hint="Used only for the calorie estimate.">
          <Segmented label="Effort" options={levels} value={item.effort} onChange={(effort) => set({ effort })} />
        </Labelled>
      ) : null}
      {kcal ? <T v="small">About {formatNumber(kcal, 0)} kcal (estimate)</T> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1.5, borderColor: color.line, borderRadius: radius.l, padding: 16, gap: 14 },
  setRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  setNo: { width: 28, textAlign: 'center' },
});
