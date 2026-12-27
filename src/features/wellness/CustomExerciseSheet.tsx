import { useState } from 'react';
import { StyleSheet, View } from 'react-native';
import type { ExerciseGroup } from '@/core/types';
import { saveCustomExercise } from '@/data/actions';
import { GROUPS, metFor, usesDistance, type Exercise } from '@/library/exercises';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { toast } from '@/ui/feedback';
import { Labelled, TextField } from '@/ui/Field';
import { tick } from '@/ui/haptics';
import { Photo } from '@/ui/Photo';
import { photoName } from '@/ui/photo-name';
import { Sheet } from '@/ui/Sheet';
import { Tap } from '@/ui/Tap';
import { color, radius } from '@/ui/theme';

const PICTURES = [
  'dumbbell',
  'barbell',
  'kettlebell',
  'machine',
  'cable',
  'band',
  'bench',
  'pull-up-bar',
  'gym-rings',
  'jump-rope',
  'mat',
  'exercise-ball',
  'foam-roller',
  'running-shoe',
  'treadmill',
  'bicycle',
  'stairs',
  'swimming-pool',
  'boxing-glove',
  'soccer-ball',
  'racket',
  'mountain',
  'stopwatch',
];

export function CustomExerciseSheet({
  open,
  onClose,
  existing,
  name = '',
  onSaved,
}: {
  open: boolean;
  onClose: () => void;
  existing?: Exercise;
  name?: string;
  onSaved?: (ex: Exercise) => void;
}) {
  return open ? <Inner onClose={onClose} existing={existing} name={name} onSaved={onSaved} /> : null;
}

function Inner({
  onClose,
  existing,
  name: first,
  onSaved,
}: {
  onClose: () => void;
  existing?: Exercise;
  name: string;
  onSaved?: (ex: Exercise) => void;
}) {
  const [name, setName] = useState(existing?.name ?? first);
  const [group, setGroup] = useState<ExerciseGroup>(existing?.group ?? 'strength');
  const [art, setArt] = useState(existing && photoName(existing.art));
  const [notes, setNotes] = useState(existing?.notes ?? '');
  const picture = art ?? GROUPS.find((g) => g.id === group)!.art;
  const save = () => {
    const rec = { name: name.trim(), group, art: picture, ...(notes.trim() && { notes: notes.trim() }) };
    const id = saveCustomExercise(rec, existing?.id);
    onClose();
    toast(existing ? 'Exercise changed.' : `${rec.name} added to your exercises.`);
    const ex: Exercise = { id, custom: true, ...rec };
    onSaved?.({ ...ex, met: metFor(ex), distance: usesDistance(ex) });
  };
  return (
    <Sheet
      open
      onClose={onClose}
      title={existing ? 'Edit exercise' : 'Add your own exercise'}
      footer={
        <Button
          label={existing ? 'Save changes' : 'Add exercise'}
          disabled={!name.trim()}
          onPress={save}
          testID="save-exercise"
        />
      }>
      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        maxLength={80}
        placeholder="For example: Rope climb"
        testID="exercise-name"
      />
      <Labelled label="Type">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} role="radiogroup" aria-label="Type">
          {GROUPS.map((g) => (
            <Chip key={g.id} role="radio" label={g.label} on={g.id === group} onPress={() => setGroup(g.id)} />
          ))}
        </View>
      </Labelled>
      <Labelled label="Picture">
        <View style={styles.pictures} role="radiogroup" aria-label="Picture">
          {PICTURES.map((p) => (
            <Tap
              key={p}
              role="radio"
              aria-checked={p === picture}
              aria-label={p.replace(/-/g, ' ')}
              onPress={() => {
                tick();
                setArt(p);
              }}
              style={[styles.picture, p === picture && { borderColor: color.black }]}>
              <Photo art={p} size={48} />
            </Tap>
          ))}
        </View>
      </Labelled>
      <TextField
        label="Notes (optional)"
        value={notes}
        onChangeText={setNotes}
        multiline
        maxLength={600}
        placeholder="How you do it, or anything to remember"
      />
    </Sheet>
  );
}

const styles = StyleSheet.create({
  pictures: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  picture: {
    width: 58,
    height: 58,
    borderRadius: radius.m + 3,
    borderWidth: 2,
    borderColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
