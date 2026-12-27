/*
 * Makes the food and drink catalogue: src/library/food-list.json
 *   data/sources/usda-sr28.tsv  USDA National Nutrient Database, release 28 (public domain)
 *   data/usda-picks.mjs         the halal filter and the naming rules
 *   data/dishes.mjs             home-cooked dishes, calculated from their ingredients
 *   data/food-photos.mjs        which photo each food shows
 *
 * A value missing from the source stays null, and the app shows it as "no data". It is never guessed.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { DISHES } from '../data/dishes.mjs';
import { photoFor } from '../data/food-photos.mjs';
import { INGREDIENTS, INGREDIENT_LABEL } from '../data/ingredients.mjs';
import * as P from '../data/usda-picks.mjs';

const num = (s) => (s === '' || s == null ? null : Number(s));
const [, ...lines] = readFileSync('data/sources/usda-sr28.tsv', 'utf8').trim().split('\n');
const usda = lines.map((line) => {
  const c = line.split('\t');
  const sodium = num(c[9]);
  return {
    ndb: c[0],
    group: c[1],
    desc: c[2],
    // Order: energy, protein, carbohydrate, fat, fibre, sugar, salt. Salt = sodium x 2.5.
    n: [num(c[3]), num(c[4]), num(c[6]), num(c[5]), num(c[7]), num(c[8]), sodium == null ? null : sodium * 0.0025],
    portions: [
      [num(c[10]), c[11]],
      [num(c[12]), c[13]],
    ].filter(([g, label]) => g && label),
  };
});
const byDesc = new Map(usda.map((f) => [f.desc, f]));

const round = (v, d) => (v == null ? null : Number(v.toFixed(d)));
const roundAll = (n) => n.map((v, i) => round(v, i === 0 ? 0 : i === 6 ? 2 : 1));

/* ---------- Names ---------- */

const VARIETY_FIRST =
  /^(Beans|Cabbage|Mushrooms|Onions|Lettuce|Rice|Peppers|Oranges|Grapes|Cherries|Currants|Apples|Pears|Plums|Avocados|Melons|Dates|Squash|Radishes|Corn|Lima beans|Peas|Raisins|Potatoes|Noodles|Olives|Kale|Pineapple|Walnuts|Chestnuts)$/;

const TOKEN_FIX = [
  [/^(cooked )?dry heat$/i, 'baked or grilled'],
  [/^boiled(, or baked)?$/i, 'boiled'],
  [
    /^without salt$|^without added salt$|^no salt added$|^unenriched$|^enriched$|^mature seeds$|^drained( solids)?$|^drained$|^solids$|^sulfured$|^mixed species$|^all commercial varieties$|^all varieties$|^year round average$|^regular$|^globe or french$|^all areas$|^chinese preserving melon$|^common$|^all types$|^uncooked$|^plain$|^without added sugar$|^sectioned$|^flesh and skin$|^flesh$|^without salt added$|^ripe$|^dried \(desiccated\)$/i,
    '',
  ],
  [/^canned or bottled$/i, 'packaged'],
  [/^unheated$/i, ''],
  [/^kernels cut off cob$/i, 'kernels'],
  [/^frozen$/i, 'frozen'],
];

const PLACE_NAMES =
  /\b(west indian|tahitian|new zealand|american|hawaii|atlantic|pacific|alaska|chinese|japanese|european|spanish|italian|hawaiian|greenland|hungarian|swiss|savoy|brazil|valencia|virginia|california|brussels|jerusalem|bartlett|bosc|anjou|thompson|asian|medjool|deglet noor|granny smith|fuji|gala|welsh|scotch|english)\b/gi;

function tidyName(desc) {
  if (P.NAME_FIX[desc]) return P.NAME_FIX[desc];
  let s = desc
    .replace(/^(Fish|Nuts|Seeds|Spices|Beverages|Cereals|Snacks), /, '')
    .replace(
      /\s*\((liquid expressed|liquid from|includes|bulb and|may have|pak-|danish|slip skin|european type)[^)]*\)/gi,
      (m) => (/pak-/.test(m) ? ' (pak choi)' : '')
    )
    .replace(/, prepared with calcium sulfate and magnesium chloride \(nigari\)/, '')
    .replace(/, cooked, boiled/g, ', boiled')
    .replace(/, cooked, dry heat/g, ', baked or grilled')
    .replace(/, cooked, steamed/g, ', steamed')
    .replace(/, cooked, baked/g, ', baked')
    .replace(/no added fat/, '')
    .replace(/\(garbanzo beans, bengal gram\)/, '')
    .replace(/\(blackeyes, crowder, southern\)|\(blackeyes\)/, '')
    .replace(/canned, drained solids|canned, drained|canned solids/, 'canned')
    .replace(/, from raw and stone ground kernels/, '')
    .replace(/, from roasted and toasted kernels.*$/, ', toasted')
    .replace(/, includes skin/, '')
    .replace(/, (drained )?solids with bone( and liquid)?/, ', with bones')
    .replace(/, drained without salt$/, '');
  let parts = s.split(/,\s*/).map((t) => t.trim());
  parts = parts
    .map((t, i) => {
      if (i === 0) return t;
      const hit = TOKEN_FIX.find(([re]) => re.test(t));
      return hit ? hit[1] : t;
    })
    .filter(Boolean)
    .map((t) => t.replace(/^\(([^)]*)\)$/, '$1'));
  if (
    parts.length > 1 &&
    VARIETY_FIRST.test(parts[0]) &&
    !/^(raw|boiled|canned|frozen|dried|baked|cooked|packaged|with|without|sprouted|immature|pickled|steamed|sauteed|from|peeled|navels|stir-fried|freeze|green or|sour \(|dill)/i.test(
      parts[1]
    )
  ) {
    const [head, variety, ...rest] = parts;
    parts = [`${variety} ${head.toLowerCase()}`, ...rest];
  }
  s = parts.join(', ').replace(/\s+/g, ' ').replace(/ ,/g, ',').trim();
  s = s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
  s = s.replace(PLACE_NAMES, (m) => m.replace(/\b[a-z]/g, (c) => c.toUpperCase()));
  return s.charAt(0).toUpperCase() + s.slice(1);
}

const RENAMES = [
  [/^Tomato products, canned, sauce, with onions, green peppers, and celery/, 'Tomato sauce with onion, pepper and celery'],
  [/^Tomato products, canned, sauce, with (\w+)/, 'Tomato sauce with $1'],
  [/^Tomato products, canned, (\w+)/, 'Tomato $1'],
  [/^Artichokes, globe or french/i, 'Artichokes'],
  [/^Broccoli raab/, 'Broccoli raab'],
  [/^Chinese \(pak choi\) cabbage/, 'Pak choi'],
  [/^Chinese \(pe-tsai\) cabbage/, 'Chinese leaf (pe-tsai)'],
  [/^Mountain yam, hawaii/i, 'Mountain yam'],
  [/^Cherimoya/, 'Cherimoya'],
  [/^Passion-fruit, granadilla, purple/, 'Passion fruit'],
  [/^Winter squash, (\w)(\w+)/, (_, a, b) => `${a.toUpperCase()}${b} squash`],
  [/^Summer squash, zucchini, includes skin/, 'Courgette (zucchini)'],
  [/^Balsam-pear \(bitter gourd\), pods/, 'Bitter gourd'],
  [/^Balsam-pear \(bitter gourd\), leafy tips/, 'Bitter gourd leaves'],
  [/^Broadbeans \(fava beans\)/, 'Broad beans (fava)'],
  [/^Broadbeans, immature seeds/, 'Broad beans, fresh'],
  [/^Beans, fava, in pod/, 'Broad beans in the pod'],
  [/^Cowpeas, catjang/, 'Catjang beans'],
  [/^Cowpeas(?=, (raw|boiled|canned))/, 'Black-eyed beans'],
  [/^Cowpeas, immature seeds/, 'Black-eyed beans, fresh'],
  [/^Cowpeas, leafy tips/, 'Cowpea leaves'],
  [/^Cowpeas, young pods with seeds/, 'Cowpea pods'],
  [/^Gourd, dishcloth \(towelgourd\)/, 'Luffa gourd'],
  [/^Gourd, white-flowered \(calabash\)/, 'Bottle gourd'],
  [/^Waxgourd, chinese preserving melon|^Waxgourd/i, 'Winter melon (wax gourd)'],
  [/^Eggplant/, 'Aubergine (eggplant)'],
  [/^Arugula/, 'Rocket (arugula)'],
  [/^Rutabagas/, 'Swede (rutabaga)'],
  [/^Summer squash, zucchini/, 'Courgette (zucchini)'],
  [/^Summer squash, crookneck and straightneck/, 'Yellow squash'],
  [/^Summer squash, scallop/, 'Pattypan squash'],
  [/^Snap beans, green/, 'Green beans'],
  [/^Snap beans, yellow/, 'Yellow beans'],
  [/^Edible-podded peas/, 'Mangetout and sugar snap peas'],
  [/^Spring or scallions onions/, 'Spring onions'],
  [/^Young green onions, tops only/, 'Spring onion tops'],
  [/^Hot chili peppers, (\w+)/, 'Hot chilli pepper, $1'],
  [/^Hot chile peppers, sun-dried/, 'Hot chilli pepper, dried'],
  [/^Sweet peppers, (\w+)/, 'Sweet pepper, $1'],
  [/^Sweet corn, (\w+)/, 'Sweetcorn, $1'],
  [/^Chickpeas/, 'Chickpeas'],
  [/^Mungo beans/, 'Urad beans'],
  [/^Pigeon peas \(red gram\)/, 'Pigeon peas (toor)'],
  [/^Pigeonpeas, immature seeds/, 'Pigeon peas, fresh'],
  [/^Peas, green, split/, 'Split peas'],
  [/^Green peas, split/, 'Split peas'],
  [/^Split peas/, 'Split peas'],
  [/^Kiwifruit, green/, 'Kiwi fruit'],
  [/^Plums, dried \(prunes\)/, 'Prunes'],
  [/^Dried \(prunes\) plums/, 'Prunes'],
  [/^Seaweed, laver/, 'Nori seaweed'],
  [/^Seaweed, (\w+)/, '$1 seaweed'],
  [/^Coriander \(cilantro\) leaves/, 'Coriander leaves'],
  [/^Coriander leaf, dried/, 'Coriander leaves, dried'],
  [/^Swamp cabbage.*(raw|boiled)$/, 'Water spinach, $1'],
  [/^Vinespinach.*raw$/, 'Malabar spinach, raw'],
  [/^Oriental radishes/, 'White radish (daikon)'],
  [/^Jute, potherb/, 'Jute leaves (molokhia)'],
  [/^Pepper, black/, 'Black pepper'],
  [/^Pepper, white/, 'White pepper'],
  [/^Pepper, red or cayenne/, 'Cayenne pepper'],
  [/^Pepper, banana/, 'Banana pepper'],
  [/^Butter, tahini|^Sesame butter, tahini/, 'Tahini'],
  [/^Almonds$/, 'Almonds'],
  [/^Coconut meat/, 'Coconut'],
  [/^Coconut water/, 'Coconut water, fresh'],
  [/^(Cashew|Pistachio|Macadamia|Pine|Ginkgo) nuts/, '$1 nuts'],
  [/^Brazilnuts/, 'Brazil nuts'],
  [/^Litchis/, 'Lychees'],
  [/^Pummelo/, 'Pomelo'],
  [/^Wheat flour, white, all-purpose/, 'White flour'],
  [/^Wheat flours, bread/, 'Bread flour'],
  [/^Wheat flour, whole-grain/, 'Whole wheat flour (atta)'],
  [/^Wheat flour, white, cake/, 'Cake flour'],
  [/^Tilapia/, 'Tilapia'],
];

const SMALL = { '.25': '¼', '.5': '½', '.75': '¾', '.333': '⅓', '.33': '⅓', 1.5: '1½' };

/** Cup and spoon sizes are US ones. Ounces are left out because grams are always offered. */
function tidyPortion([grams, raw]) {
  let label = raw
    .replace(/\s+/g, ' ')
    .replace(/,? *\((?!about)[^)]*\)/g, '')
    .replace(/,? (yield|refuse|nlea serving|without refuse|edible).*$/i, '')
    .replace(/\btbsp\b/i, 'tablespoon')
    .replace(/\btsp\b/i, 'teaspoon')
    .replace(/^1 serving,\s*/i, '')
    .trim();
  if (/\boz\b|\blb\b|\bpound|\bnlea\b|inch|"|package|container|\bcan\b|cubic|quart|\bpkg|^1 serving$|unit/i.test(label))
    return null;
  const m = label.match(/^(\d*\.?\d+)\s+(.*)$/);
  if (m) label = `${SMALL[m[1]] ?? m[1]} ${m[2]}`;
  label = label.replace(/,\s*/g, ', ').replace(/[, ]+$/, '');
  if (!/^[\d¼½¾⅓]/.test(label)) label = `1 ${label}`;
  if (/^\d+$/.test(label)) label = `${label} item`;
  label = label.replace(/^([2-9]) (tablespoon|teaspoon|cup)\b/, '$1 $2s');
  if (label.length > 34 || !grams) return null;
  return [label.toLowerCase(), round(grams, 1)];
}

const alsoCalled = (text) =>
  P.ALSO_CALLED.filter(([re]) => re.test(text))
    .map(([, words]) => words)
    .join(' ');

/* ---------- Plain foods ---------- */

const foods = [];
const names = new Set();
function add(food) {
  const key = food.name.toLowerCase();
  if (names.has(key)) return;
  names.add(key);
  foods.push(food);
}

function plainFood(f, name, category) {
  if (f.n[0] == null) return;
  const portions = f.portions.map(tidyPortion).filter(Boolean);
  const seen = new Set();
  add({
    id: `usda:${f.ndb}`,
    name,
    category,
    n: roundAll(f.n),
    portions: portions.filter(([label]) => !seen.has(label) && seen.add(label)),
    words: alsoCalled(`${name} ${f.desc}`) || undefined,
  });
}

for (const [group, picks] of Object.entries(P.ONLY)) {
  for (const [desc, name] of picks) {
    const f = byDesc.get(desc);
    if (!f || f.group !== group) throw new Error(`Not in the USDA file: ${desc}`);
    plainFood(f, name, P.GROUPS[group]);
  }
}

for (const f of usda) {
  const category = P.GROUPS[f.group];
  if (!category || P.ONLY[f.group]) continue;
  if (P.FORBIDDEN.test(f.desc) || P.BRAND.test(f.desc)) continue;
  if (P.CLUTTER.test(f.desc.replace(/without salt( added)?|without added salt/gi, '')) || P.SKIP_NAMES.test(f.desc)) continue;
  let name = tidyName(f.desc);
  for (const [re, to] of RENAMES) {
    if (re.test(name)) {
      name = name.replace(re, to);
      name = name.charAt(0).toUpperCase() + name.slice(1);
      break;
    }
  }
  const drink = /juice/i.test(name) && !/lemon|lime/i.test(name);
  plainFood(f, name, drink ? 'Drinks' : category);
}

for (const [desc, name, category] of P.EXTRA) {
  const f = byDesc.get(desc);
  if (!f) throw new Error(`Not in the USDA file: ${desc}`);
  plainFood(f, name, category);
}

/* ---------- Dishes ---------- */

/** Dishes and plain foods that belong together when browsing. */
const SAME_SHELF = {
  'Lentils and beans': 'Beans and lentils',
  'Fish dishes': 'Fish',
  'Grain dishes': 'Grains and cereals',
  'Bread dishes': 'Breads',
  Dairy: 'Dairy and eggs',
  'Egg dishes': 'Dairy and eggs',
};

for (const dish of DISHES) {
  let raw = 0;
  const total = [0, 0, 0, 0, 0, 0, 0];
  for (const [key, grams] of dish.items) {
    const f = byDesc.get(INGREDIENTS[key]);
    if (!f) throw new Error(`Unknown ingredient "${key}" in ${dish.name}`);
    raw += grams;
    f.n.forEach((v, i) => {
      // One unknown value makes the whole total unknown, unless the amount is a pinch of spice.
      if (v == null) total[i] = grams <= 15 ? total[i] : null;
      else if (total[i] != null) total[i] += (v * grams) / 100;
    });
  }
  const cooked = raw * dish.left;
  add({
    id: `dish:${dish.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')}`,
    name: dish.name,
    category: SAME_SHELF[dish.category] ?? dish.category,
    n: roundAll(total.map((v) => (v == null ? null : (v / cooked) * 100))),
    portions: [[dish.serving.label, dish.serving.grams]],
    places: dish.places,
    words: dish.words || undefined,
    estimate: true,
    made: dish.items.filter(([k]) => k !== 'water').map(([k]) => INGREDIENT_LABEL[k] ?? k),
  });
}

/* ---------- Checks ---------- */

const CATEGORY_WORDS = /pork|bacon|\bham\b|lard|gelatin|wine|beer|chicken|beef|lamb|mutton/i;
const bad = foods.filter((f) => CATEGORY_WORDS.test(`${f.name}`));
if (bad.length) throw new Error(`Not allowed: ${bad.map((f) => f.name).join(', ')}`);
for (const f of foods) {
  const [kcal, protein, carbs, fat] = f.n;
  if (protein == null || carbs == null || fat == null) continue;
  const fromMacros = protein * 4 + carbs * 4 + fat * 9;
  if (kcal > 950 || kcal < 0 || (kcal > 60 && Math.abs(fromMacros - kcal) / kcal > 0.55))
    console.warn('Look at this one:', f.name, f.n.join(' '), 'from macros', Math.round(fromMacros));
}
if (new Set(foods.map((f) => f.id)).size !== foods.length) throw new Error('Two foods share an id');

// Fruit is normally eaten raw, so the word is only kept where it tells two entries apart.
const used = new Set(foods.map((f) => f.name));
for (const f of foods) {
  const short = f.name.replace(/, raw( or frozen)?\b/, '');
  if (f.category === 'Fruit' && short !== f.name && !used.has(short)) {
    used.add(short);
    f.name = short;
  }
}

// The photo for each food. `near` means that the photo shows a similar food, which the food's page mentions.
for (const f of foods) {
  const { photo, similar } = photoFor(f.name, f.category);
  f.art = photo;
  if (similar) f.near = true;
}

foods.sort((a, b) => a.name.localeCompare(b.name, 'en'));
writeFileSync('src/library/food-list.json', JSON.stringify(foods));

const count = {};
for (const f of foods) count[f.category] = (count[f.category] ?? 0) + 1;
console.log(`${foods.length} foods and drinks`, count);
