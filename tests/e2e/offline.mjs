/*
 * Checks the installable website: it opens and saves without internet, keeps records after closing,
 * offers updates, and gives back a saved backup. Needs a finished website: npm run build:web
 */
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const PORT = Number(process.env.TEST_PORT ?? 8095);
const BASE = process.env.BASE_PATH ?? '';
process.env.APP_URL = `http://localhost:${PORT}${BASE}`;
const { chromium, finish, helpers, result, SIZES, watch } = await import('./lib.mjs');
const check = (name, ok, detail) => console.log(result(name, ok, detail));
const equal = (name, got, want) =>
  check(name, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);

const work = mkdtempSync(join(tmpdir(), 'tmb-'));
const site = join(work, 'site');
cpSync(process.env.DIST ?? 'dist', site, { recursive: true });
const serve = () =>
  spawn('node', ['scripts/serve.mjs'], { env: { ...process.env, PORT: String(PORT), DIST: site }, stdio: 'ignore' });
const up = async () => {
  for (let i = 0; i < 50 && !(await fetch(process.env.APP_URL).catch(() => null)); i++)
    await new Promise((r) => setTimeout(r, 100));
};
let server = serve();
await up();

const problems = [];
const open = async () => {
  const context = await chromium.launchPersistentContext(join(work, 'profile'), { viewport: SIZES.phone, acceptDownloads: true });
  const page = context.pages()[0] ?? (await context.newPage());
  page.setDefaultTimeout(8000);
  watch(page, problems);
  return { context, page, h: helpers(page) };
};

try {
  let { context, page, h } = await open();
  const manifest = await (await fetch(`${process.env.APP_URL}/manifest.webmanifest`)).json();
  equal(
    'the manifest has the name and a full-screen window',
    [manifest.name, manifest.display],
    ['Trying My Best', 'standalone']
  );
  const icons = await Promise.all(
    manifest.icons.map(async (i) => (await fetch(`http://localhost:${PORT}${i.src}`)).headers.get('content-type'))
  );
  equal('and working icons', icons, ['image/png', 'image/png', 'image/png']);

  await h.go('/');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForFunction(() => navigator.serviceWorker.controller);
  const cdp = await context.newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  equal(
    'the browser says it can be installed',
    installabilityErrors.map((e) => e.errorId),
    []
  );

  // Test browsers do not send the install message themselves, so a stand-in is sent on the first screen.
  await page.evaluate(() => {
    const e = new Event('beforeinstallprompt', { cancelable: true });
    e.prompt = async () => void (window.asked = true);
    e.userChoice = Promise.resolve({ outcome: 'dismissed' });
    window.dispatchEvent(e);
  });
  await h.id('opening').waitFor({ state: 'detached' });
  await h.tap('home-deen');
  await h.press(/^Account and settings/, false);
  await h.press('Install the app');
  check('the install button opens the browser’s own question', await page.evaluate(() => window.asked === true));

  const photos = () =>
    page.evaluate(async () => {
      const name = (await caches.keys()).find((k) => k.startsWith('trying-my-best-photos-'));
      const all = await (await caches.open(name)).keys();
      return [all.filter((r) => r.url.includes('/small/')).length, all.filter((r) => r.url.includes('/large/')).length];
    });
  equal('all small photos are saved, and no large ones yet', await photos(), [readdirSync(join(site, 'photos/small')).length, 0]);
  await h.go('/wellness/food/item/usda:09003');
  await page.waitForFunction(() => document.querySelector('[data-photo="apple"] img[src*="/large/"]')?.naturalWidth === 480);
  await h.settle();
  equal('a large photo is saved once it was opened', (await photos())[1], 1);

  server.kill();
  await page.waitForTimeout(300);
  await h.go('/deen/salah');
  check('opens without internet, also on an inner page', (await h.title()) === 'Salah', await h.title());
  await h.tap('fajr-jamaah');
  await h.go('/wellness/food/library');
  check('the food library works without internet', await h.see(/^1,\d+ items/));
  await h.settle(600);
  const widths = (name) =>
    page
      .locator(`[data-photo${name ? `="${name}"` : ''}]:visible img:visible`)
      .evaluateAll((all) => all.map((i) => i.naturalWidth));
  const listed = (await widths()).slice(0, 6);
  equal('with its photos', listed, Array(6).fill(160));
  await h.go('/wellness/food/item/usda:09003');
  await h.settle();
  equal('an opened food keeps its large photo', await widths('apple'), [160, 480]);
  await h.go('/wellness/workouts/exercise/ex:barbell-squat');
  check('and so do the exercise steps', await h.see('How to do it'));
  await h.settle();
  equal('a page that is new to the device shows the small photo', await widths('barbell'), [160]);
  await context.close();

  ({ context, page, h } = await open());
  await page.goto(`${process.env.APP_URL}/`);
  await h.id('opening').waitFor();
  check('opening the app again, without internet, plays the opening', true);
  await h.id('opening').waitFor({ state: 'detached' });
  check(
    'both pictures are there',
    (await h.homePictures()).every((w) => w === 1672)
  );
  await h.tap('home-wellness');
  check('and the home screen works', await h.see('Workout days'));
  await h.go('/deen/salah');
  equal('records are still there after closing the browser', await h.id('fajr-jamaah').getAttribute('aria-checked'), 'true');

  await h.go('/account');
  const [download] = await Promise.all([page.waitForEvent('download'), h.press(/^Save a backup/, false)]);
  const file = join(work, 'backup.json');
  await download.saveAs(file);
  const backup = JSON.parse(readFileSync(file, 'utf8'));
  equal(
    'a backup holds the record',
    backup.records.map((r) => r.data.status),
    ['jamaah']
  );
  await h.press(/^Delete all my records/, false);
  await h.tap('confirm');
  await h.see('All your records were deleted.');
  await h.go('/deen/salah');
  equal('deleting removes it', await h.id('fajr-jamaah').getAttribute('aria-checked'), 'false');
  await h.go('/account');
  const choose = async (path) => {
    const [chooser] = await Promise.all([page.waitForEvent('filechooser'), h.press(/^Restore a backup/, false)]);
    await chooser.setFiles(path);
  };
  const wrong = join(work, 'wrong.json');
  writeFileSync(wrong, '{"hello":1}');
  await choose(wrong);
  check('a wrong file is refused', await h.see('This file is not a backup from this app.'));
  await choose(file);
  await h.settle();
  await h.tap('confirm');
  await h.see('1 record restored.');
  await h.go('/deen/salah');
  equal('restoring brings it back', await h.id('fajr-jamaah').getAttribute('aria-checked'), 'true');

  const sw = join(site, 'sw.js');
  writeFileSync(sw, readFileSync(sw, 'utf8').replace(/trying-my-best-(\w{12})/, 'trying-my-best-000000000000'));
  server = serve();
  await up();
  await h.go('/deen');
  check('a new version is offered', await h.see('A new version of the app is ready.', 9000));
  await Promise.all([page.waitForEvent('load'), h.press('Update')]);
  await h.settle(500);
  const kept = await page.evaluate(() => caches.keys());
  equal(
    'and only the new copy stays',
    kept.filter((k) => !k.includes('photos')),
    ['trying-my-best-000000000000']
  );
  equal('with the photos that were already there', [kept.length, (await photos())[1] >= 1], [2, true]);
  await context.close();
} catch (e) {
  check('finished', false, e.message.split('\n').slice(0, 4).join(' '));
}
equal(
  'no browser errors',
  [...new Set(problems)].filter((p) => !/Failed to load resource|ERR_CONNECTION/.test(p)),
  []
);
server.kill();
rmSync(work, { recursive: true, force: true });
finish();
