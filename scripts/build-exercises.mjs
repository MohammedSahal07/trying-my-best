/*
 * Makes the exercise library used by the app.
 *   data/sources/free-exercise-db.json  strength, stretching and other gym exercises (public domain text)
 *   data/activities.mjs                 cardio, walking, sports and more, written for this app
 * Output:
 *   src/library/exercise-list.json     the searchable list
 *   src/library/exercise-steps.json  "how to do it" steps, loaded only when an exercise is opened
 *
 * The photos in free-exercise-db are never used, because this app does not show people.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { ACTIVITIES } from '../data/activities.mjs';

const source = JSON.parse(readFileSync('data/sources/free-exercise-db.json', 'utf8'));

/** Covered by our own activities, named after a brand, or not a stand-alone exercise. */
const SKIP = new Set([
  'Aqua Jogging',
  'Assault Runner',
  'Bicycling',
  'Bicycling, Stationary',
  'Burpees',
  'Butt Kicks',
  'Elliptical Trainer',
  'Fan Bike',
  'High Knees',
  'Hiking',
  'Hill Sprints',
  'Jogging, Treadmill',
  'Jumping Jacks',
  'Kickboard Swimming',
  'Prowler Sprint',
  'Recumbent Bike',
  'Rope Jumping',
  'Rowing, On Water',
  'Rowing, Stationary',
  'Rucking',
  'Running, Outdoor',
  'Running, Treadmill',
  'Shadow Boxing',
  'Shuttle Runs',
  'Skating',
  'Sprints',
  'Stairmaster',
  'Step Mill',
  'Swimming, Backstroke',
  'Swimming, Breaststroke',
  'Swimming, Butterfly',
  'Swimming, Freestyle',
  'Trail Running/Walking',
  'Walking, Outdoor',
  'Walking, Treadmill',
  'Prone Manual Hamstring',
]);

/** Clearer names. */
const RENAME = {
  Butterfly: 'Machine chest fly',
  'Air Bike': 'Bicycle crunch',
  Pullups: 'Pull-up',
  Pushups: 'Push-up',
  'Pushups (Close and Wide Hand Positions)': 'Push-up, close and wide hands',
  'Bodyweight Squat': 'Bodyweight squat',
  'Butt Lift (Bridge)': 'Glute bridge',
  'Butt-Ups': 'Plank hip raise',
  'Barbell Bench Press - Medium Grip': 'Barbell bench press',
  'Gorilla Chin/Crunch': 'Chin-up with knee crunch',
  'Rickshaw Carry': 'Frame carry',
  'Rickshaw Deadlift': 'Frame deadlift',
  Crucifix: 'Straight-arm side hold',
  'Iron Cross': 'Dumbbell straight-arm sweep',
  'Iron Crosses (stretch)': 'Lying leg crossover, face down',
  'Bottoms Up': 'Lying hip raise',
  "Conan's Wheel": 'Strongman wheel carry',
  'Hug A Ball': 'Exercise ball hug stretch',
  'London Bridges': 'Rope climb hold',
  'Rocky Pull-Ups/Pulldowns': 'Front and back pull-up',
  'Dips - Chest Version': 'Dips, chest focus',
  'Dips - Triceps Version': 'Dips, triceps focus',
  'Barbell Squat': 'Barbell back squat',
  'Cable Iron Cross': 'Cable straight-arm pull-down, both sides',
  'Tire Flip': 'Tyre flip',
  Adductor: 'Foam roll: inner thigh',
  'V-Bar Pullup': 'V-Bar pull-up',
};

const KEEP_CASE = new Set(
  [
    'T-Bar',
    'V-Bar',
    'EZ',
    'E-Z',
    'IT',
    'Arnold',
    'Zottman',
    'Romanian',
    'Olympic',
    'Turkish',
    'Svend',
    'Tate',
    'Smith',
    'Cuban',
    'Bulgarian',
    'JM',
    'Pallof',
    'Russian',
    'Janda',
    'Frankenstein',
    'Otis',
    'Spinal',
    'Z',
    'Y',
    'W',
    'Gironda',
    'Cossack',
    'Superman',
  ].filter((w) => w !== 'Spinal')
);

const SOFT_TISSUE = /-SMR$/;

function tidyName(raw) {
  if (RENAME[raw]) return RENAME[raw];
  let name = raw;
  if (SOFT_TISSUE.test(name)) name = `Foam roll: ${name.replace(SOFT_TISSUE, '')}`;
  name = name.replace(/ - /g, ', ').replace(/\s+/g, ' ').trim();
  const words = name.split(' ').map((w) => {
    const bare = w.replace(/[(),]/g, '');
    if (KEEP_CASE.has(bare)) return w;
    return w.toLowerCase();
  });
  const joined = words.join(' ');
  return joined.charAt(0).toUpperCase() + joined.slice(1);
}

const EQUIPMENT = {
  'body only': 'No equipment',
  machine: 'Machine',
  other: 'Other',
  'foam roll': 'Foam roller',
  kettlebells: 'Kettlebell',
  dumbbell: 'Dumbbell',
  cable: 'Cable',
  barbell: 'Barbell',
  bands: 'Band',
  'medicine ball': 'Medicine ball',
  'exercise ball': 'Exercise ball',
  'e-z curl bar': 'EZ bar',
};

/** Photos (data/photos.json) for the kinds of equipment. Every photo shows an object, never a person. */
const ART = {
  machine: 'machine',
  'foam roll': 'foam-roller',
  kettlebells: 'kettlebell',
  dumbbell: 'dumbbell',
  cable: 'cable',
  barbell: 'barbell',
  bands: 'band',
  'medicine ball': 'medicine-ball',
  'exercise ball': 'exercise-ball',
  'e-z curl bar': 'ez-bar',
};

/** Finds the right photo from the name when the equipment is "other" or "body only". */
const ART_BY_NAME = [
  [/ab roller/i, 'ab-wheel'],
  [/smr/i, 'foam-roller'],
  [/battling|ropes/i, 'battle-rope'],
  [/band/i, 'band'],
  [/suspended|with straps/i, 'gym-rings'],
  [/\bring|muscle up/i, 'gym-rings'],
  [/tire/i, 'tyre'],
  [/sandbag|keg|atlas|heavy bag|yoke/i, 'sandbag'],
  [/sled|plate|weighted squat|harness/i, 'weight-plate'],
  [/box|depth jump|step-up|jump leap|stairs|side to side/i, 'plyo-box'],
  [/pull-?up|chin|hang|rope climb|london/i, 'pull-up-bar'],
  [/parallel|dips?\b/i, 'dip-bars'],
  [/bench|chair|hyperextension|row/i, 'bench'],
  [/sprint|cone|hurdle|hop|skip|acceleration|start technique|claw|carioca|stride|butt kick/i, 'running-shoe'],
  [/deadlift|axle|log lift|farmer|bell|chain|carry|walk|wheel|crucifix/i, 'barbell'],
  [/balance board/i, 'yoga-block'],
];

/** Names where the word rules above would pick the wrong object. */
const ART_FIX = {
  'Side To Side Chins': 'pull-up-bar',
  'Bodyweight Walking Lunge': 'mat',
  'Chin To Chest Stretch': 'mat',
  'Close-Grip Push-Up off of a Dumbbell': 'dumbbell',
  'Bench Dips': 'bench',
  'Weighted Bench Dip': 'bench',
  'Weighted Pull Ups': 'pull-up-bar',
  'Svend Press': 'weight-plate',
  'Wrist Roller': 'weight-plate',
  'Backward Drag': 'weight-plate',
  'Forward Drag with Press': 'weight-plate',
  'Quick Leap': 'plyo-box',
  'Incline Push-Up': 'bench',
  'Decline Push-Up': 'bench',
};

function artFor(ex) {
  if (ART_FIX[ex.name]) return ART_FIX[ex.name];
  if (ART[ex.equipment] && !/smr/i.test(ex.name)) return ART[ex.equipment];
  return ART_BY_NAME.find(([re]) => re.test(ex.name))?.[1] ?? 'mat';
}

const MOBILITY =
  /smr|circles?\b|dynamic|rotation|windmill|inchworm|cat stretch|scissor|world's greatest|leg raises|balance board|elbows back|pelvic tilt|groiners|sit squats|shoulder raise|standing toe touches|cocoons/i;
const BODY_OTHER =
  /pull-?up|chin|dips?\b|muscle up|inverted row|hang\b|rope climb|london|jump|hop|skip|sprint|suspended|bodyweight|bench leg|knee\/hip|donkey|platform hamstring|push-?up|push off|leap|push-off/i;

function groupFor(ex) {
  if (MOBILITY.test(ex.name) && (ex.category === 'stretching' || /balance board|smr/i.test(ex.name))) return 'mobility';
  if (ex.category === 'stretching') return 'stretching';
  if (ex.equipment === 'body only') return 'bodyweight';
  if (ex.equipment === 'other' && BODY_OTHER.test(ex.name)) return 'bodyweight';
  return 'strength';
}

const cap = (s) => s.charAt(0).toUpperCase() + s.slice(1);
const slug = (s) =>
  s
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');

/** Plain text only: no brand names, links or stray spaces. */
function tidyStep(step) {
  return step
    .replace(/\bBosu( ball)?\b/gi, 'balance trainer')
    .replace(/\s+/g, ' ')
    .replace(/^Tip:\s*/i, 'Tip: ')
    .trim();
}

const list = [];
const how = {};
const seenNames = new Set();

for (const [name, group, art, met, words, distance] of ACTIVITIES) {
  const id = `act:${slug(name)}`;
  const row = { id, name, group, art };
  if (met) {
    const [light, moderate, vigorous] = met;
    row.met = Object.fromEntries(Object.entries({ light, moderate, vigorous }).filter(([, v]) => v != null));
  }
  if (words) row.words = words;
  if (distance) row.distance = true;
  list.push(row);
  seenNames.add(name.toLowerCase());
}

for (const ex of source) {
  if (SKIP.has(ex.name)) continue;
  const name = tidyName(ex.name);
  if (seenNames.has(name.toLowerCase())) continue;
  seenNames.add(name.toLowerCase());
  const id = `ex:${slug(ex.id)}`;
  const row = { id, name, group: groupFor(ex), art: artFor(ex) };
  if (EQUIPMENT[ex.equipment]) row.equipment = EQUIPMENT[ex.equipment];
  row.muscles = ex.primaryMuscles.map(cap);
  if (ex.secondaryMuscles.length) row.also = ex.secondaryMuscles.map(cap);
  const extra = [ex.category === 'olympic weightlifting' ? 'olympic lifting' : ex.category];
  if (name.toLowerCase() !== ex.name.toLowerCase()) extra.push(ex.name.toLowerCase());
  row.words = extra.join(' ');
  list.push(row);
  const steps = ex.instructions.map(tidyStep).filter(Boolean);
  if (steps.length) how[id] = steps;
}

// Floor exercises have no equipment. A second mat photo keeps the long stretching list from looking all the same.
for (const x of list) if (x.art === 'mat' && x.group !== 'bodyweight') x.art = 'mat-rolled';

const ids = new Set(list.map((x) => x.id));
if (ids.size !== list.length) throw new Error('Two exercises have the same id');

list.sort((a, b) => a.name.localeCompare(b.name, 'en'));
writeFileSync('src/library/exercise-list.json', JSON.stringify(list));
writeFileSync('src/library/exercise-steps.json', JSON.stringify(how));

const count = {};
for (const x of list) count[x.group] = (count[x.group] ?? 0) + 1;
console.log(`${list.length} exercises`, count);
