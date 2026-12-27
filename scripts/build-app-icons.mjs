/*
 * Draws the app icon and saves it in every size that phones and computers ask for.
 * The icon is the ring from the My Deen dashboard: five arcs, one for each daily prayer.
 *   node scripts/build-app-icons.mjs
 */
import { mkdirSync } from 'node:fs';
import { chromium } from '../tests/e2e/lib.mjs';

const COLORS = ['#3C8DE8', '#E8A800', '#E2571E', '#B8216F', '#5538B5'];
const point = (r, deg) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return `${(50 + r * Math.cos(a)).toFixed(3)} ${(50 + r * Math.sin(a)).toFixed(3)}`;
};

/** `size` is how much of the square the ring fills, from 0 to 1. */
function ring(size, color) {
  const stroke = 15 * size;
  const r = 50 * size - stroke / 2;
  const gap = ((stroke + 3.4 * size) / (Math.PI * r)) * 180;
  return COLORS.map((c, i) => {
    const from = i * 72 + gap / 2;
    const to = (i + 1) * 72 - gap / 2;
    return `<path d="M${point(r, from)}A${r} ${r} 0 0 1 ${point(r, to)}" stroke="${color ?? c}" stroke-width="${stroke}" stroke-linecap="round" fill="none"/>`;
  }).join('');
}
const square = (inner, bg) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100" width="100%" height="100%">${bg ? `<rect width="100" height="100" fill="${bg}"/>` : ''}${inner}</svg>`;

mkdirSync('public/icons', { recursive: true });
const white = '#FFFFFF';
const files = [
  ['assets/icon.png', 1024, square(ring(0.68), white)],
  ['assets/android-icon-foreground.png', 1024, square(ring(0.5))],
  ['assets/android-icon-monochrome.png', 1024, square(ring(0.5, '#000000'))],
  ['assets/splash-icon.png', 600, square(ring(0.94))],
  ['assets/favicon.png', 96, square(ring(0.98))],
  ['public/icons/icon-192.png', 192, square(ring(0.92))],
  ['public/icons/icon-512.png', 512, square(ring(0.92))],
  ['public/icons/maskable-512.png', 512, square(ring(0.6), white)],
  ['public/icons/apple-touch-icon.png', 180, square(ring(0.68), white)],
];

const browser = await chromium.launch();
for (const [path, size, svg] of files) {
  const page = await browser.newPage({ viewport: { width: size, height: size } });
  await page.setContent(
    `<style>*{margin:0}body{width:${size}px;height:${size}px;overflow:hidden}svg{display:block}</style>${svg}`
  );
  await page.screenshot({ path, omitBackground: true });
  await page.close();
}
await browser.close();
console.log(`${files.length} icons saved`);
