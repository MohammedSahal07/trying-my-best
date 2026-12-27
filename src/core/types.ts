/** Every kind of record the app stores. Records are kept on the device and, if signed in, synced. */

export type PrayerId = 'fajr' | 'dhuhr' | 'asr' | 'maghrib' | 'isha';
export type SalahStatus = 'alone' | 'jamaah' | 'qada' | 'missed';

/** A calendar day written as YYYY-MM-DD in the user's own time zone. */
export type DateStr = string;

export type SalahRec = {
  date: DateStr;
  prayer: PrayerId;
  status: SalahStatus;
  /** When the current status was chosen (ms). Kept when the same status is saved again. */
  since: number;
  /**
   * Set while this record adds one prayer to the Qada total. It starts when "Didn't pray" is chosen.
   * It stays if the answer changes to "Prayed as qada", because only the Qada section may reduce the
   * total, and it is cleared when the record is corrected to alone or jama'ah.
   */
  missedAt?: number;
};

/** Missed prayers added with the calculator. One entry can cover several prayers. */
export type QadaPastRec = {
  prayers: PrayerId[];
  start: DateStr;
  end: DateStr;
  note?: string;
  addedAt: number;
};

/** Make-up prayers entered by hand in the Qada section. */
export type QadaMakeupRec = {
  prayer: PrayerId;
  count: number;
  date: DateStr;
  addedAt: number;
};

export type QadaLogType = 'missed' | 'past' | 'correction' | 'makeup' | 'makeup-change';

/** A line in the Qada history. For reading only: totals are never calculated from it. */
export type QadaLogRec = {
  type: QadaLogType;
  prayer: PrayerId;
  delta: number;
  date: DateStr;
  detail?: string;
  at: number;
};

export type QuranRec = {
  type: 'read' | 'listen';
  date: DateStr;
  minutes: number;
  note?: string;
  addedAt: number;
};

export type TallyType = 'dhikr' | 'dua';
export type TallyItemRec = { type: TallyType; name: string; text?: string; addedAt: number };
export type TallyCountRec = { type: TallyType; itemId: string; date: DateStr; count: number };

export type CommitmentKey = 'movies' | 'songs';
export type CommitmentRec = { key: CommitmentKey; date: DateStr; kept: boolean };

export type ExerciseGroup =
  | 'strength'
  | 'bodyweight'
  | 'cardio'
  | 'walking'
  | 'running'
  | 'cycling'
  | 'swimming'
  | 'stretching'
  | 'mobility'
  | 'sports';

export type WorkoutSet = { reps?: number; weightKg?: number };
export type Effort = 'light' | 'moderate' | 'vigorous';

export type WorkoutItem = {
  exerciseId: string;
  name: string;
  group: ExerciseGroup;
  art: string;
  minutes?: number;
  sets?: WorkoutSet[];
  distanceKm?: number;
  effort?: Effort;
  /** How hard the activity is, copied from the library so the entry does not depend on it later. */
  met?: { light?: number; moderate?: number; vigorous?: number };
  /** Estimated calories, saved with the numbers used so that later edits to weight do not rewrite history. */
  kcalEstimate?: number;
};

export type WorkoutRec = {
  date: DateStr;
  items: WorkoutItem[];
  /** Time for the whole workout, when the user gave one. Otherwise the exercise times are added up. */
  minutes?: number;
  notes?: string;
  addedAt: number;
};

export type CustomExerciseRec = {
  name: string;
  group: ExerciseGroup;
  art: string;
  notes?: string;
  addedAt: number;
};

export type Nutrients = {
  kcal: number | null;
  protein: number | null;
  carbs: number | null;
  fat: number | null;
  fibre: number | null;
  sugar: number | null;
  salt: number | null;
};

export type CustomFoodRec = {
  name: string;
  servingLabel: string;
  servingGrams: number | null;
  /** Nutrients for one serving. */
  perServing: Nutrients;
  drink: boolean;
  addedAt: number;
};

export type Meal = 'breakfast' | 'lunch' | 'dinner' | 'snack' | 'drink';

export type FoodLogRec = {
  date: DateStr;
  meal: Meal;
  foodId: string;
  name: string;
  art: string;
  quantity: number;
  unitLabel: string;
  grams: number | null;
  /** Totals for the amount eaten, copied when saved. null means the source has no value. */
  totals: Nutrients;
  estimate: boolean;
  addedAt: number;
};

export type ProfileRec = { weightKg?: number; weekStart?: 0 | 1 | 6 };

export type KindMap = {
  salah: SalahRec;
  qadaPast: QadaPastRec;
  qadaMakeup: QadaMakeupRec;
  qadaLog: QadaLogRec;
  quran: QuranRec;
  tallyItem: TallyItemRec;
  tallyCount: TallyCountRec;
  commitment: CommitmentRec;
  workout: WorkoutRec;
  customExercise: CustomExerciseRec;
  customFood: CustomFoodRec;
  foodLog: FoodLogRec;
  profile: ProfileRec;
};

export type Kind = keyof KindMap;

export const KINDS: Kind[] = [
  'salah',
  'qadaPast',
  'qadaMakeup',
  'qadaLog',
  'quran',
  'tallyItem',
  'tallyCount',
  'commitment',
  'workout',
  'customExercise',
  'customFood',
  'foodLog',
  'profile',
];

/** A stored row. `data` is null once deleted, so the deletion can reach other devices. */
export type StoredRec<K extends Kind = Kind> = {
  id: string;
  kind: K;
  data: KindMap[K] | null;
  updatedAt: number;
  dirty: boolean;
};

export type Table<K extends Kind> = Record<string, KindMap[K]>;
export type Tables = { [K in Kind]: Table<K> };
