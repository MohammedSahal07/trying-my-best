import type { Effort, ExerciseGroup } from './types';

/*
 * Calorie estimates use the standard formula: calories = MET x body weight (kg) x hours.
 * A MET says how hard an activity is compared with sitting still.
 * An estimate is only given when the user has entered body weight and time, and there is a MET value
 * for the activity. Otherwise the answer is null and the app shows no number.
 */

export type MetRange = { light?: number; moderate?: number; vigorous?: number };

/** Speeds for which the ACSM walking and running equations are considered reasonable (km/h). */
const WALK_LIMITS = [2.5, 7.2] as const;
const RUN_LIMITS = [6.5, 24] as const;

/** MET from pace on level ground, using the ACSM metabolic equations. */
export function metFromPace(
  group: ExerciseGroup,
  distanceKm: number | undefined,
  minutes: number | undefined
): number | null {
  if (!distanceKm || !minutes) return null;
  const kmh = distanceKm / (minutes / 60);
  const metresPerMinute = (kmh * 1000) / 60;
  if (group === 'walking' && kmh >= WALK_LIMITS[0] && kmh <= WALK_LIMITS[1]) {
    return (0.1 * metresPerMinute + 3.5) / 3.5;
  }
  if (group === 'running' && kmh >= RUN_LIMITS[0] && kmh <= RUN_LIMITS[1]) {
    return (0.2 * metresPerMinute + 3.5) / 3.5;
  }
  return null;
}

export function estimateCalories(input: {
  group: ExerciseGroup;
  met?: MetRange;
  effort?: Effort;
  minutes?: number;
  distanceKm?: number;
  weightKg?: number;
}): number | null {
  const { group, met, effort = 'moderate', minutes, distanceKm, weightKg } = input;
  if (!minutes || minutes <= 0 || !weightKg || weightKg <= 0) return null;
  const value = metFromPace(group, distanceKm, minutes) ?? met?.[effort] ?? met?.moderate ?? null;
  if (value == null) return null;
  return Math.round(value * weightKg * (minutes / 60));
}

/** Pace as minutes per kilometre, e.g. "6:30". */
export function pace(distanceKm?: number, minutes?: number): string | null {
  if (!distanceKm || !minutes) return null;
  const secs = Math.round((minutes * 60) / distanceKm);
  return `${Math.floor(secs / 60)}:${String(secs % 60).padStart(2, '0')}`;
}
