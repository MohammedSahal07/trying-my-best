import { execFileSync, spawn } from 'node:child_process';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
process.env.APP_URL = 'http://localhost:8090';
const { chromium, finish, helpers, result, SIZES, watch } = await import('../e2e/lib.mjs');
const { mail, startGateway, state } = await import('./gateway.mjs');

const here = dirname(fileURLToPath(import.meta.url));
const root = resolve(here, '../..');
const stop = startGateway();
const site = spawn('node', [resolve(root, 'scripts/serve.mjs')], {
  env: { ...process.env, PORT: '8090', DIST: process.env.DIST ?? resolve(root, 'dist') },
  stdio: 'ignore',
});
const sql = (q) =>
  execFileSync('docker', ['compose', 'exec', '-T', 'db', 'psql', '-U', 'postgres', '-Atc', q], {
    cwd: here,
    encoding: 'utf8',
  }).trim();

const check = (name, ok, detail) => console.log(result(name, ok, detail));
const equal = (name, got, want) =>
  check(name, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
const step = (name) => console.log(`\n${name}`);

const browser = await chromium.launch();
const problems = [];
async function device(size) {
  const context = await browser.newContext({ viewport: SIZES[size], serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(8000);
  watch(page, problems);
  const h = helpers(page);
  return {
    page,
    ...h,
    async enter(email, password, create) {
      await h.go('/account');
      if (create) await h.radio('Create account').click();
      await h.fill('email', email);
      await h.fill('password', password);
      await h.tap('submit-account');
    },
    async synced() {
      await h.go('/account');
      await h.id('sync-now').waitFor();
      await h.tap('sync-now');
      await page.getByText('Everything is synced').locator('visible=true').first().waitFor();
    },
    qada: async () => {
      await h.go('/deen/qada');
      return (await h.text('qada-total')).match(/\d+/)[0];
    },
    rows: () =>
      page.evaluate(
        () =>
          new Promise((done) => {
            const r = indexedDB.open('trying-my-best');
            r.onsuccess = () => {
              const q = r.result.transaction('records').objectStore('records').getAll();
              q.onsuccess = () => done(q.result.map((x) => x.space));
            };
          })
      ),
  };
}

const pass = 'a-long-test-password';
try {
  for (let i = 0; i < 50 && !(await fetch('http://localhost:8090').catch(() => null)); i++)
    await new Promise((r) => setTimeout(r, 100));
  const phone = await device('phone');
  const computer = await device('desktop');

  step('A new account takes the records already on the device');
  await phone.go('/deen/salah');
  await phone.tap('fajr-missed');
  await phone.tap('dhuhr-jamaah');
  await phone.go('/deen/quran');
  await phone.fill('quran-minutes', 20);
  await phone.tap('save-quran');
  await phone.settle(300);
  await phone.enter('one@example.com', 'short', true);
  check('a short password is refused', await phone.see('at least 8 characters'));
  await phone.fill('password', pass);
  await phone.tap('submit-account');
  check('signed in', await phone.see('one@example.com'));
  await phone.synced();
  check(
    'the records are in the database',
    Number(sql('select count(*) from public.records')) >= 3,
    sql('select count(*) from public.records')
  );
  check('and no longer in the no-account space', !(await phone.rows()).includes('local'));

  step('A second device');
  await computer.enter('one@example.com', 'wrong-password');
  check('a wrong password is explained', await computer.see('That email and password do not match'));
  await computer.fill('password', pass);
  await computer.tap('submit-account');
  await computer.see('one@example.com');
  await computer.synced();
  equal('has the same Qada total', await computer.qada(), '1');
  await computer.go('/deen/details/reading');
  check('and the same reading time', await computer.see('20 min'));

  step('Changes travel both ways');
  await computer.go('/deen/salah');
  await computer.tap('fajr-alone');
  await computer.synced();
  await phone.synced();
  equal('a correction on the computer reaches the phone', await phone.qada(), '0');

  step('Both devices record the same prayer while offline');
  state.offline = true;
  await phone.go('/deen/salah');
  await phone.tap('asr-missed');
  await phone.go('/account');
  await phone.tap('sync-now');
  check('the phone says it is offline and what is waiting', await phone.see('will sync when you are back online'));
  await computer.go('/deen/salah');
  await computer.tap('asr-missed');
  await computer.settle(200);
  state.offline = false;
  await phone.synced();
  await computer.synced();
  await phone.synced();
  equal('it counts once on the phone', await phone.qada(), '1');
  equal('and once on the computer', await computer.qada(), '1');
  equal('and once in the history', await computer.page.getByText('Asr not prayed').locator('visible=true').count(), 1);

  step('Deleting');
  await phone.go('/deen/details/reading');
  await phone.press(/^Delete 20 min/, false);
  await phone.synced();
  await computer.synced();
  await computer.go('/deen/details/reading');
  check('a deleted entry disappears from the other device', await computer.see('Not recorded'));

  step('Privacy between people');
  const other = await device('phone');
  await other.enter('two@example.com', pass, true);
  await other.see('two@example.com');
  await other.synced();
  equal('another person starts with nothing', await other.qada(), '0');
  const login = await (
    await fetch('http://localhost:54321/auth/v1/token?grant_type=password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ email: 'two@example.com', password: pass }),
    })
  ).json();
  const api = (path, token, init = {}) =>
    fetch(`http://localhost:54321/rest/v1/${path}`, {
      ...init,
      headers: { 'content-type': 'application/json', authorization: `Bearer ${token}` },
    });
  const one = sql("select id from auth.users where email = 'one@example.com'");
  const theirs = await (await api(`records?user_id=eq.${one}`, login.access_token)).json();
  equal('asking the server directly for someone else’s records gives nothing', theirs, []);
  const write = await api('records', login.access_token, {
    method: 'POST',
    body: JSON.stringify({ user_id: one, id: 'x', kind: 'salah', data: {}, updated_at: 1 }),
  });
  check('writing into someone else’s records is refused', write.status === 403, write.status);
  const change = await api(`records?user_id=eq.${one}`, login.access_token, {
    method: 'PATCH',
    body: JSON.stringify({ data: null }),
  });
  check('changing them is refused', change.status === 403, change.status);
  const nobody = await api('records', 'test-anon-key');
  check('without signing in nothing can be read', nobody.status === 401, nobody.status);
  const nobodyPush = await api('rpc/push_records', 'test-anon-key', { method: 'POST', body: JSON.stringify({ items: [] }) });
  check('or written', nobodyPush.status === 401, nobodyPush.status);
  const nobodyDelete = await api('rpc/delete_my_account', 'test-anon-key', { method: 'POST', body: '{}' });
  check('or deleted', nobodyDelete.status === 401, nobodyDelete.status);

  step('Signing out and in again');
  await computer.go('/account');
  await computer.tap('sign-out');
  check('says the records are safe', await computer.see('Your records were removed from this device'));
  equal('nothing is left on the device', await computer.rows(), []);
  await computer.enter('one@example.com', pass);
  await computer.see('one@example.com');
  await computer.synced();
  equal('everything comes back', await computer.qada(), '1');

  step('Forgotten password');
  await other.go('/account');
  await other.tap('sign-out');
  await other.see('Your records were removed');
  await other.go('/account');
  await other.fill('email', 'two@example.com');
  await other.press('Forgot password');
  check('says that an email is coming', await other.see('is on its way'));
  for (let i = 0; i < 30 && !mail.length; i++) await other.settle(100);
  const link = mail
    .at(-1)
    ?.match(/https?:\/\/[^\s"<>]*verify[^\s"<>]*/)?.[0]
    .replaceAll('&amp;', '&');
  check('the email has a link', Boolean(link), mail.at(-1)?.slice(0, 300));
  await other.page.goto(link);
  await other.id('new-password').waitFor();
  check('the link leaves no secret in the address bar', !other.page.url().includes('token'), 'a token in the address');
  await other.fill('new-password', 'another-long-password');
  await other.tap('save-password');
  check('the new password is saved', await other.see('Your new password is saved.'));
  await other.go('/account');
  await other.tap('sign-out');
  await other.see('Your records were removed');
  await other.enter('two@example.com', 'another-long-password');
  check('and works', await other.see('two@example.com'));

  await other.page.goto(link);
  check('a used link is explained', await other.see('This link has expired or was already used'));

  step('Deleting everything');
  await phone.go('/account');
  await phone.press(/^Delete all my records/, false);
  await phone.tap('confirm');
  await phone.see('All your records were deleted.');
  await phone.synced();
  await computer.synced();
  equal('reaches the other device', await computer.qada(), '0');
  equal(
    'no record keeps its content online',
    sql(`select count(*) from public.records where user_id = '${one}' and data is not null`),
    '0'
  );
  await phone.go('/account');
  await phone.press(/^Delete my account/, false);
  await phone.tap('confirm');
  check('the account can be deleted', await phone.see('Your account was deleted.'));
  equal(
    'nothing of it is left online',
    sql(
      `select (select count(*) from auth.users where id = '${one}') + (select count(*) from public.records where user_id = '${one}')`
    ),
    '0'
  );
  equal('the other account is untouched', sql("select count(*) from auth.users where email = 'two@example.com'"), '1');
} catch (e) {
  check('finished', false, e.message.split('\n').slice(0, 4).join(' '));
  if (process.env.SHOTS) {
    let n = 0;
    for (const c of browser.contexts())
      for (const p of c.pages()) await p.screenshot({ path: `${process.env.SHOTS}/sync-${n++}.png` });
  }
}
const unexpected = [...new Set(problems)].filter((p) => !/Failed to load resource/.test(p));
equal('no browser errors', unexpected, []);
await browser.close();
site.kill();
stop();
finish();
