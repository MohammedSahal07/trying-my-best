/*
 * Builds the icon and illustration files used by the app.
 *   node scripts/build-icons.mjs
 * Sources (see src/library/credits.ts):
 *   - Phosphor Icons (MIT): interface icons
 *   - Fluent Emoji Flat by Microsoft (MIT): food and sport objects. Only objects are listed, never people.
 *   - assets/equipment/*.svg: gym equipment drawn for this app
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const require = createRequire(import.meta.url);
const root = new URL('..', import.meta.url);

const PHOSPHOR = `
mosque sun-horizon sun cloud-sun moon moon-stars star-and-crescent book-open book-open-text headphones hand-heart
shield-check film-slate music-notes clock-counter-clockwise barbell bowl-food heartbeat leaf
caret-left caret-right caret-down caret-up x plus minus check check-circle trash pencil-simple
calendar-blank calendar-check calendar-dots magnifying-glass user-circle gear-six cloud-check cloud-slash cloud-arrow-up
warning-circle info download-simple upload-simple sign-out arrow-counter-clockwise calculator
list-bullets chart-bar timer fire footprints sneaker-move path scales users-three user x-circle
note-pencil envelope-simple lock-key eye eye-slash question arrows-clockwise fork-knife drop
circle-dashed repeat house device-mobile desktop database
`
  .trim()
  .split(/\s+/);

const WEIGHTS = ['regular', 'bold', 'duotone', 'fill'];
const icons = {};
for (const name of PHOSPHOR) {
  icons[name] = {};
  for (const w of WEIGHTS) {
    const file = w === 'regular' ? name : `${name}-${w}`;
    const svg = readFileSync(new URL(`node_modules/@phosphor-icons/core/assets/${w}/${file}.svg`, root), 'utf8');
    const paths = [...svg.matchAll(/<path d="([^"]+)"([^>]*)>/g)].map(([, d, rest]) =>
      /opacity="0.2"/.test(rest) ? { d, soft: true } : { d }
    );
    icons[name][w] = paths;
  }
}
writeFileSync(
  new URL('src/ui/icon-data.ts', root),
  `// Made by scripts/build-icons.mjs from Phosphor Icons (MIT). Do not edit by hand.
export type IconPath = { d: string; soft?: boolean };
export type IconWeight = 'regular' | 'bold' | 'duotone' | 'fill';
export const ICONS = ${JSON.stringify(icons)} satisfies Record<string, Record<IconWeight, IconPath[]>>;
`
);

const FLUENT = `
running-shoe hiking-boot bicycle soccer-ball basketball american-football baseball softball tennis volleyball
rugby-football cricket-game field-hockey ice-hockey lacrosse ping-pong badminton boxing-glove martial-arts-uniform
goal-net ice-skate skis sled canoe sailboat skateboard roller-skate bowling flying-disc curling-stone diving-mask
goggles ballet-shoes bow-and-arrow stopwatch mountain kick-scooter flag-in-hole snowflake horse
avocado bagel baguette-bread banana beans bell-pepper beverage-box birthday-cake blueberries bowl-with-spoon
bread broccoli brown-mushroom bubble-tea burrito butter candy canned-food carrot cheese-wedge cherries chestnut
chocolate-bar coconut cooked-rice cookie cooking croissant cucumber cup-with-straw cupcake curry-rice custard dango
doughnut dumpling ear-of-corn egg eggplant falafel fish flatbread french-fries garlic ginger-root glass-of-milk
grapes green-apple green-salad honey-pot hot-beverage hot-pepper ice ice-cream jar kiwi-fruit leafy-green lemon
lime mango mate melon moon-cake olive onion pancakes pea-pod peach peanuts pear pie pineapple popcorn
pot-of-food potato pretzel red-apple rice-ball rice-cracker roasted-sweet-potato salt sandwich
shallow-pan-of-food shaved-ice shortcake soft-ice-cream spaghetti steaming-bowl strawberry stuffed-flatbread
sushi taco takeout-box tamale tangerine teacup-without-handle teapot tomato waffle
watermelon herb seedling sheaf-of-rice fork-and-knife-with-plate droplet
`
  .trim()
  .split(/\s+/);

const fluent = require('@iconify-json/fluent-emoji-flat/icons.json');
const art = {};
for (const name of FLUENT) {
  const icon = fluent.icons[name] ?? fluent.icons[fluent.aliases?.[name]?.parent];
  if (!icon) throw new Error(`No Fluent illustration called ${name}`);
  art[name] = icon.body.replace(/^<g fill="none">([\s\S]*)<\/g>$/, '$1');
}
const dir = new URL('assets/equipment/', root);
for (const file of readdirSync(dir).filter((f) => f.endsWith('.svg'))) {
  const svg = readFileSync(new URL(file, dir), 'utf8');
  art[file.replace('.svg', '')] = svg
    .replace(/^[\s\S]*?<svg[^>]*>/, '')
    .replace(/<\/svg>\s*$/, '')
    .replace(/\n\s*/g, '');
}
writeFileSync(
  new URL('src/ui/art-data.ts', root),
  `// Made by scripts/build-icons.mjs. Fluent Emoji (MIT) and equipment drawings made for this app. Do not edit by hand.
export const ART: Record<string, string> = ${JSON.stringify(art)};
`
);
console.log(`${PHOSPHOR.length} icons, ${Object.keys(art).length} illustrations`);
