import { addToDraft } from '@/data/draft';
import { metFor, usesDistance, usesSets, type Exercise } from '@/library/exercises';

/** Adds an exercise to the workout being written. */
export const pick = (ex: Exercise) =>
  addToDraft(
    { exerciseId: ex.id, name: ex.name, group: ex.group, art: ex.art, met: metFor(ex), distance: usesDistance(ex) ?? false },
    usesSets(ex.group)
  );
