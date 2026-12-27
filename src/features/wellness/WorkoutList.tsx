import { useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { pace } from '@/core/calories';
import { relativeDay } from '@/core/dates';
import type { WorkoutItem, WorkoutRec } from '@/core/types';
import { workoutKcal, workoutMinutes } from '@/core/wellness';
import { removeRecord } from '@/data/actions';
import { editInDraft, useDraft } from '@/data/draft';
import { useTable } from '@/data/store';
import { Button } from '@/ui/Button';
import { confirm, toast } from '@/ui/feedback';
import { formatKm, formatMinutes, formatNumber, plural } from '@/ui/format';
import { List, Row, Section } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { T } from '@/ui/T';
import { ArtTile } from './Tile';
import type { Workout } from './useWellness';

const names = (w: WorkoutRec) => {
  const all = [...new Set(w.items.map((i) => i.name))];
  return all.length <= 2 ? all.join(', ') : `${all[0]}, ${all[1]} and ${all.length - 2} more`;
};

/** "3 sets: 12 × 20 kg, 10 × 20 kg" and so on. Only says what was entered. */
export function itemFacts(i: WorkoutItem): string {
  const sets = i.sets?.map((s) =>
    s.reps != null && s.weightKg != null
      ? `${s.reps} × ${formatNumber(s.weightKg)} kg`
      : s.reps != null
        ? `${s.reps} reps`
        : s.weightKg != null
          ? `${formatNumber(s.weightKg)} kg`
          : 'done'
  );
  const p = i.group === 'walking' || i.group === 'running' ? pace(i.distanceKm, i.minutes) : null;
  return [
    i.minutes != null && formatMinutes(i.minutes),
    i.distanceKm != null && formatKm(i.distanceKm),
    p && `${p} per km`,
    sets?.length && `${plural(sets.length, 'set')}: ${sets.join(', ')}`,
  ]
    .filter(Boolean)
    .join('. ');
}

export function WorkoutList({ items, first = 12 }: { items: Workout[]; first?: number }) {
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState(first);
  return (
    <View style={{ gap: 10 }}>
      <List>
        {items.slice(0, shown).map((w) => {
          const minutes = workoutMinutes(w);
          const kcal = workoutKcal(w);
          return (
            <Row
              key={w.id}
              left={<ArtTile art={w.items[0]?.art ?? 'dumbbell'} />}
              title={names(w)}
              note={[
                relativeDay(w.date),
                plural(w.items.length, 'exercise'),
                kcal != null && `about ${formatNumber(kcal, 0)} kcal`,
              ]
                .filter(Boolean)
                .join(', ')}
              value={minutes != null ? formatMinutes(minutes) : undefined}
              onPress={() => setOpen(w.id)}
            />
          );
        })}
      </List>
      {items.length > shown ? <Button kind="secondary" label="Show more" onPress={() => setShown(shown + 30)} /> : null}
      <WorkoutSheet id={open} onClose={() => setOpen(null)} />
    </View>
  );
}

export function WorkoutSheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const router = useRouter();
  const table = useTable('workout');
  const w = id ? table[id] : undefined;
  const minutes = w ? workoutMinutes(w) : null;
  const kcal = w ? workoutKcal(w) : null;

  const edit = () => {
    const open = () => {
      editInDraft(id!, w!);
      onClose();
      router.push('/wellness/workouts/log');
    };
    const draft = useDraft.getState().draft;
    if (!draft?.items.length || draft.editing === id) return open();
    onClose();
    confirm({
      title: 'You have an unsaved workout',
      body: 'Opening this one will remove the workout you have not saved yet.',
      confirm: 'Remove and open',
      danger: true,
      run: open,
    });
  };

  return (
    <Sheet
      open={w != null}
      onClose={onClose}
      title={w ? relativeDay(w.date) : 'Workout'}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            kind="danger"
            label="Delete"
            icon="trash"
            style={{ flex: 1 }}
            onPress={() => {
              onClose();
              toast('Workout deleted.', { label: 'Undo', run: removeRecord('workout', id!) });
            }}
          />
          <Button label="Edit" icon="pencil-simple" style={{ flex: 1 }} onPress={edit} testID="edit-workout" />
        </View>
      }>
      {w ? (
        <>
          <View style={{ gap: 2 }}>
            <T v="figure">{minutes != null ? formatMinutes(minutes) : 'Time not recorded'}</T>
            {kcal != null ? <T v="small">About {formatNumber(kcal, 0)} kcal used. This is an estimate.</T> : null}
          </View>
          <List>
            {w.items.map((i, n) => (
              <Row key={n} left={<ArtTile art={i.art} />} title={i.name} note={itemFacts(i) || 'No numbers entered'} />
            ))}
          </List>
          {w.notes ? (
            <Section title="Notes" gap={4}>
              <T>{w.notes}</T>
            </Section>
          ) : null}
        </>
      ) : null}
    </Sheet>
  );
}
