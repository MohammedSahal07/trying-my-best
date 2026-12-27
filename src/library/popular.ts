/** Everyday items, shown first while nothing has been searched for. A test checks that every id exists. */
export const POPULAR_FOODS = [
  'usda:14411',
  'usda:20045',
  'dish:roti',
  'usda:01129',
  'usda:01211',
  'usda:09421',
  'usda:09040',
  'usda:09003',
  'dish:tea-with-sugar',
  'dish:coffee-with-milk',
  'usda:01116',
  'dish:wholemeal-bread-homemade',
  'dish:white-bread-homemade',
  'dish:dal-tadka',
  'dish:hummus',
  'usda:08121',
  'usda:16057',
  'usda:12061',
  'usda:11367',
  'dish:naan-homemade',
  'dish:falafel',
  'usda:09200',
  'usda:19296',
  'dish:lentil-soup-arabic-style',
  'usda:20121',
  'usda:11205',
  'usda:11529',
  'dish:karak-tea',
  'dish:paratha-plain',
  'usda:15237',
  'usda:09206',
  'usda:14209',
];

export const POPULAR_EXERCISES = [
  'act:walking',
  'act:running',
  'act:cycling',
  'act:brisk-walking',
  'ex:pushups',
  'ex:bodyweight-squat',
  'ex:plank',
  'act:swimming-freestyle',
  'act:walking-to-the-masjid',
  'act:jump-rope',
  'ex:barbell-squat',
  'ex:barbell-deadlift',
  'ex:barbell-bench-press-medium-grip',
  'ex:dumbbell-bicep-curl',
  'ex:dumbbell-shoulder-press',
  'ex:pullups',
  'ex:bodyweight-walking-lunge',
  'ex:crunches',
  'ex:hamstring-stretch',
  'act:football-soccer',
  'act:badminton',
  'act:treadmill-walking',
];

/** Puts the user's own and recent items first, then everyday items, then the rest from A to Z. */
export function usualFirst<T extends { id: string; custom?: boolean }>(all: T[], recentIds: string[], popular: string[]): T[] {
  const byId = new Map(all.map((i) => [i.id, i]));
  const first = new Set<T>();
  for (const id of recentIds.slice(0, 12)) if (byId.has(id)) first.add(byId.get(id)!);
  for (const i of all) if (i.custom) first.add(i);
  for (const id of popular) if (byId.has(id)) first.add(byId.get(id)!);
  return [...first, ...all.filter((i) => !first.has(i))];
}
