import { useEffect, useMemo, useState } from 'react';
import type { MetRange } from '@/core/calories';
import type { ExerciseGroup } from '@/core/types';
import { useTable } from '@/data/store';
import { POPULAR_EXERCISES } from './popular';
import { searchList } from './search';

export type Exercise = {
  id: string;
  name: string;
  group: ExerciseGroup;
  art: string;
  equipment?: string;
  muscles?: string[];
  also?: string[];
  words?: string;
  met?: MetRange;
  /** Distance makes sense for this activity. */
  distance?: boolean;
  custom?: boolean;
  notes?: string;
};

export const GROUPS: { id: ExerciseGroup; label: string; art: string }[] = [
  { id: 'strength', label: 'Strength', art: 'dumbbell' },
  { id: 'bodyweight', label: 'Bodyweight', art: 'pull-up-bar' },
  { id: 'cardio', label: 'Cardio', art: 'jump-rope' },
  { id: 'walking', label: 'Walking', art: 'running-shoe' },
  { id: 'running', label: 'Running', art: 'stopwatch' },
  { id: 'cycling', label: 'Cycling', art: 'bicycle' },
  { id: 'swimming', label: 'Swimming', art: 'swimming-pool' },
  { id: 'stretching', label: 'Stretching', art: 'mat' },
  { id: 'mobility', label: 'Mobility', art: 'foam-roller' },
  { id: 'sports', label: 'Sports', art: 'soccer-ball' },
];
export const groupLabel = (id: ExerciseGroup) => GROUPS.find((g) => g.id === id)?.label ?? id;

/** General values for exercises that have none of their own (2011 Compendium, resistance and calisthenics). */
const GROUP_MET: Partial<Record<ExerciseGroup, MetRange>> = {
  strength: { light: 3.5, moderate: 5, vigorous: 6 },
  bodyweight: { light: 2.8, moderate: 3.8, vigorous: 8 },
  stretching: { moderate: 2.3 },
  walking: { light: 2.8, moderate: 3.5, vigorous: 5 },
  running: { light: 7, moderate: 9.8, vigorous: 11.8 },
};
export const metFor = (ex: Pick<Exercise, 'group' | 'met' | 'id'>): MetRange | undefined =>
  ex.met ?? (ex.id.startsWith('act:') ? undefined : GROUP_MET[ex.group]);

export const usesDistance = (ex: Pick<Exercise, 'group' | 'distance'>) =>
  ex.distance || ex.group === 'walking' || ex.group === 'running';
export const usesSets = (group: ExerciseGroup) => group === 'strength' || group === 'bodyweight';

/* The list is a separate download, so the app opens fast and the list is only read when needed. */
let list: Exercise[] | null = null;
let loading: Promise<Exercise[]> | null = null;
export function loadExercises(): Promise<Exercise[]> {
  loading ??= import('./exercise-list.json')
    .then((m) => (list = m.default as Exercise[]))
    .catch((e: unknown) => {
      loading = null;
      throw e;
    });
  return loading;
}

/** The library plus the user's own exercises. null while it is loading. */
export function useExercises(): { all: Exercise[] | null; failed: boolean; retry: () => void } {
  const [items, setItems] = useState(list);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const custom = useTable('customExercise');
  useEffect(() => {
    let live = true;
    loadExercises().then(
      (l) => live && setItems(l),
      () => live && setFailed(true)
    );
    return () => {
      live = false;
    };
  }, [turn]);
  const all = useMemo(
    () =>
      items && [
        ...Object.entries(custom).map(([id, c]): Exercise => ({
          id,
          name: c.name,
          group: c.group,
          art: c.art,
          notes: c.notes,
          custom: true,
        })),
        ...items,
      ],
    [items, custom]
  );
  return {
    all,
    failed,
    retry: () => {
      setFailed(false);
      setTurn((t) => t + 1);
    },
  };
}

const POPULAR = new Set(POPULAR_EXERCISES);
export const searchExercises = (all: Exercise[], text: string) =>
  searchList(all, text, (e) => [e.words, e.equipment, groupLabel(e.group), ...(e.muscles ?? [])], POPULAR);

/** The steps for one exercise, or null when there are none. */
export async function loadHow(id: string): Promise<string[] | null> {
  const m = await import('./exercise-steps.json');
  return (m.default as Record<string, string[]>)[id] ?? null;
}
