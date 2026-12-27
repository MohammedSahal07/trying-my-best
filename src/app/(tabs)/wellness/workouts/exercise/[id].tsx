import { useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { View } from 'react-native';
import { relativeDay } from '@/core/dates';
import { removeRecord } from '@/data/actions';
import { CustomExerciseSheet } from '@/features/wellness/CustomExerciseSheet';
import { pick } from '@/features/wellness/pick';
import { ArtTile } from '@/features/wellness/Tile';
import { useWorkouts } from '@/features/wellness/useWellness';
import { itemFacts } from '@/features/wellness/WorkoutList';
import { groupLabel, loadHow, useExercises } from '@/library/exercises';
import { Button } from '@/ui/Button';
import { toast } from '@/ui/feedback';
import { Loading } from '@/ui/Loading';
import { List, Row, Screen, Section, useGoBack } from '@/ui/Screen';
import { T } from '@/ui/T';

const capital = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function ExercisePage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const goBack = useGoBack('/wellness/workouts/library');
  const { all, failed, retry } = useExercises();
  const workouts = useWorkouts();
  const [steps, setSteps] = useState<string[] | null>(null);
  const [editing, setEditing] = useState(false);
  const ex = useMemo(() => all?.find((e) => e.id === id), [all, id]);
  const past = useMemo(
    () => workouts.flatMap((w) => w.items.filter((i) => i.exerciseId === id).map((item) => ({ date: w.date, item }))),
    [workouts, id]
  );

  useEffect(() => {
    let live = true;
    loadHow(id).then(
      (s) => live && setSteps(s),
      () => undefined
    );
    return () => {
      live = false;
    };
  }, [id]);

  if (!ex) {
    return (
      <Screen title="Exercise" back="/wellness/workouts/library">
        {all ? (
          <T>This exercise is not in the library any more.</T>
        ) : (
          <Loading what="The exercise library" failed={failed} retry={retry} />
        )}
      </Screen>
    );
  }
  return (
    <Screen
      title={ex.name}
      subtitle={[groupLabel(ex.group), ex.equipment].filter(Boolean).join(', ')}
      back="/wellness/workouts/library"
      footer={
        <Button
          label="Add to a workout"
          icon="plus"
          testID="add-to-workout"
          onPress={() => {
            pick(ex);
            toast(`${ex.name} added to your workout.`);
            router.dismissTo('/wellness/workouts/log');
          }}
        />
      }>
      <View style={{ alignItems: 'center' }}>
        <ArtTile art={ex.art} size={176} />
      </View>
      {ex.muscles?.length ? (
        <Section title="Muscles" gap={4}>
          <T>
            {capital(ex.muscles.join(', '))}
            {ex.also?.length ? `. Also works: ${ex.also.join(', ')}` : ''}.
          </T>
        </Section>
      ) : null}
      {steps?.length ? (
        <Section title="How to do it">
          <View style={{ gap: 14 }}>
            {steps.map((s, i) => (
              <View key={i} style={{ flexDirection: 'row', gap: 14 }}>
                <T v="h3" tabular style={{ width: 22 }}>
                  {i + 1}
                </T>
                <T style={{ flex: 1 }}>{s}</T>
              </View>
            ))}
          </View>
        </Section>
      ) : null}
      {ex.notes ? (
        <Section title="Your notes" gap={4}>
          <T>{ex.notes}</T>
        </Section>
      ) : null}
      {past.length ? (
        <Section title="Your past entries" gap={4}>
          <List>
            {past.slice(0, 10).map((p, i) => (
              <Row key={i} title={relativeDay(p.date)} note={itemFacts(p.item) || 'No numbers entered'} />
            ))}
          </List>
          {past.length > 10 ? <T v="small">Showing the latest 10 of {past.length}.</T> : null}
        </Section>
      ) : null}
      {ex.custom ? (
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button kind="secondary" label="Edit" icon="pencil-simple" onPress={() => setEditing(true)} style={{ flex: 1 }} />
          <Button
            kind="danger"
            label="Delete"
            icon="trash"
            style={{ flex: 1 }}
            onPress={() => {
              const undo = removeRecord('customExercise', ex.id);
              goBack();
              toast('Exercise deleted. Past workouts keep it.', { label: 'Undo', run: undo });
            }}
          />
          <CustomExerciseSheet open={editing} onClose={() => setEditing(false)} existing={ex} />
        </View>
      ) : null}
    </Screen>
  );
}
