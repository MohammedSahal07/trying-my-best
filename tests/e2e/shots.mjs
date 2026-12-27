/*
 * Takes screenshots of several screens at once.
 *   node tests/e2e/shots.mjs <outDir> <phone|desktop> <empty|full> /deen /deen/salah ...
 */
import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { sampleRecords, seedPage } from './seed.mjs';

const { chromium } = createRequire('/')('playwright');
const [, , out, device, data, ...paths] = process.argv;
const base = process.env.APP_URL ?? 'http://localhost:8081';
const size = {
  phone: { width: 390, height: 844 },
  small: { width: 320, height: 640 },
  tablet: { width: 820, height: 1100 },
  desktop: { width: 1366, height: 860 },
}[device];
mkdirSync(out, { recursive: true });
const today = new Date().toISOString().slice(0, 10);

const browser = await chromium.launch();
const context = await browser.newContext({
  viewport: { ...size, height: process.env.TALL ? Number(process.env.TALL) : size.height },
  serviceWorkers: 'block',
});
if (data === 'full') {
  const p = await context.newPage();
  await p.goto(base + '/icons-none', { waitUntil: 'commit' });
  await seedPage(p, sampleRecords(today));
  await p.close();
}
const problems = [];
await Promise.all(
  paths.map(async (path) => {
    const page = await context.newPage();
    page.on(
      'console',
      (m) => ['error', 'warning'].includes(m.type()) && problems.push(`${path} ${m.type()}: ${m.text().slice(0, 300)}`)
    );
    page.on('pageerror', (e) => problems.push(`${path} crash: ${e.message.slice(0, 400)}`));
    await page.goto(base + path, { waitUntil: 'load' });
    await page
      .getByRole('heading', { level: 1 })
      .first()
      .waitFor({ timeout: 25_000 })
      .catch(() => problems.push(`${path}: no title appeared`));
    await page.waitForTimeout(1500);
    const wider = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    if (wider > 0) problems.push(`${path}: ${wider}px wider than the screen`);
    await page.screenshot({ path: `${out}/${device}-${data}${path.replace(/[/?=&]/g, '_')}.png` });
  })
);
await browser.close();
console.log([...new Set(problems)].join('\n') || 'No problems');
