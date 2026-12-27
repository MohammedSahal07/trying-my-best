/*
 * Builds src/ui/icon-data.ts, the small line icons of the interface, from Phosphor Icons (MIT).
 *   node scripts/build-icons.mjs
 * Food and equipment photos are made by scripts/build-photos.py.
 */
import { readFileSync, writeFileSync } from 'node:fs';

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
