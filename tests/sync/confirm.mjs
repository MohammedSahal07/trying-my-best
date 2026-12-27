/** Creating an account when the server asks people to confirm their email first, which is Supabase's normal setting. */
import { spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
process.env.APP_URL = 'http://localhost:8090';
const { chromium, finish, helpers, result, SIZES } = await import('../e2e/lib.mjs');
const { mail, startGateway } = await import('./gateway.mjs');

const root = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const stop = startGateway();
const site = spawn('node', [resolve(root, 'scripts/serve.mjs')], {
  env: { ...process.env, PORT: '8090', DIST: process.env.DIST ?? resolve(root, 'dist') },
  stdio: 'ignore',
});
for (let i = 0; i < 50 && !(await fetch(process.env.APP_URL).catch(() => null)); i++)
  await new Promise((r) => setTimeout(r, 100));

const check = (name, ok, detail) => console.log(result(name, ok, detail));
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: SIZES.phone, serviceWorkers: 'block' })).newPage();
page.setDefaultTimeout(8000);
const h = helpers(page);
try {
  await h.go('/deen/salah');
  await h.tap('fajr-missed');
  await h.go('/account');
  await h.radio('Create account').click();
  await h.fill('email', 'three@example.com');
  await h.fill('password', 'a-long-test-password');
  await h.tap('submit-account');
  check('asks to open the email', await h.see(/confirm|link/i));
  await h.settle(300);
  await h.go('/account');
  await h.fill('email', 'three@example.com');
  await h.fill('password', 'a-long-test-password');
  await h.tap('submit-account');
  check('signing in too early is explained', await h.see('Open the link in the email we sent you first'));
  for (let i = 0; i < 30 && !mail.length; i++) await h.settle(100);
  const link = mail
    .at(-1)
    ?.match(/https?:\/\/[^\s"<>]*verify[^\s"<>]*/)?.[0]
    .replaceAll('&amp;', '&');
  check('the email has a link', Boolean(link));
  await page.goto(link);
  check('the link signs in', await h.see('Your email is confirmed. You are signed in.'));
  await h.go('/account');
  check('with the right account', await h.see('three@example.com'));
  await h.tap('sync-now');
  check('and syncs', await h.see('Everything is synced'));
  await h.go('/deen/qada');
  check('the record made before is still there', /\b1\b/.test(await h.text('qada-total')));
} catch (e) {
  check('finished', false, e.message.split('\n').slice(0, 4).join(' '));
  if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/confirm.png` });
}
await browser.close();
site.kill();
stop();
finish();
