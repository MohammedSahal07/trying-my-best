import { create } from 'zustand';
import { today } from '@/core/dates';
import type { DateStr, Effort, ExerciseGroup, WorkoutItem, WorkoutRec } from '@/core/types';
import { kv } from './kv';

/*
 * The workout being written right now. It is kept on the device until it is saved or thrown away,
 * so nothing is lost if the phone closes the app in the middle of a workout.
 */

export type DraftSet = { reps: string; kg: string };
export type DraftItem = {
  key: string;
  exerciseId: string;
  name: string;
  group: ExerciseGroup;
  art: string;
  met?: WorkoutItem['met'];
  distance: boolean;
  minutes: string;
  km: string;
  effort: Effort;
  sets: DraftSet[];
};
export type Draft = {
  /** Set when an already saved workout is being changed. */
  editing: string | null;
  date: DateStr;
  minutes: string;
  notes: string;
  items: DraftItem[];
};

const KEY = 'draft:workout';

function read(): Draft | null {
  try {
    const d = JSON.parse(kv.get(KEY) ?? 'null') as Draft | null;
    return d && Array.isArray(d.items) ? d : null;
  } catch {
    return null;
  }
}

export const useDraft = create<{ draft: Draft | null }>(() => ({ draft: read() }));

const put = (draft: Draft | null) => {
  useDraft.setState({ draft });
  if (draft) kv.set(KEY, JSON.stringify(draft));
  else kv.remove(KEY);
};

let n = 0;
const newKey = () => `${Date.now().toString(36)}${n++}`;
const text = (v: number | undefined) => (v == null ? '' : String(v));

export const clearDraft = () => put(null);
export const startDraft = (date: DateStr = today()) => put({ editing: null, date, minutes: '', notes: '', items: [] });
export const changeDraft = (patch: Partial<Draft>) => {
  const d = useDraft.getState().draft;
  if (d) put({ ...d, ...patch });
};

export function editInDraft(id: string, w: WorkoutRec) {
  put({
    editing: id,
    date: w.date,
    minutes: text(w.minutes),
    notes: w.notes ?? '',
    items: w.items.map((i) => ({
      key: newKey(),
      exerciseId: i.exerciseId,
      name: i.name,
      group: i.group,
      art: i.art,
      met: i.met,
      distance: i.distanceKm != null || i.group === 'walking' || i.group === 'running',
      minutes: text(i.minutes),
      km: text(i.distanceKm),
      effort: i.effort ?? 'moderate',
      sets: (i.sets ?? []).map((s) => ({ reps: text(s.reps), kg: text(s.weightKg) })),
    })),
  });
}

export function addToDraft(item: Pick<DraftItem, 'exerciseId' | 'name' | 'group' | 'art' | 'met' | 'distance'>, sets: boolean) {
  if (!useDraft.getState().draft) startDraft();
  const d = useDraft.getState().draft!;
  put({
    ...d,
    items: [
      ...d.items,
      { ...item, key: newKey(), minutes: '', km: '', effort: 'moderate', sets: sets ? [{ reps: '', kg: '' }] : [] },
    ],
  });
}

export function changeItem(key: string, patch: Partial<DraftItem> | null) {
  const d = useDraft.getState().draft;
  if (!d) return;
  put({
    ...d,
    items: patch ? d.items.map((i) => (i.key === key ? { ...i, ...patch } : i)) : d.items.filter((i) => i.key !== key),
  });
}
