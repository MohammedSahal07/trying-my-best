/*
 * Uses the app in a real browser the way a person would: taps, typing, going back, reloading.
 *   APP_URL=http://localhost:8080 node tests/e2e/flows.mjs [phone|desktop]
 * Both halves of the app run at the same time, each in its own clean browser profile.
 */
import { base, chromium, finish, handover, result, helpers, SIZES, watch } from './lib.mjs';
import { seedPage } from './seed.mjs';

const browser = await chromium.launch();
const run = async (device, part) => {
  const log = [`\n== ${part} on ${device} ==`];
  const check = (name, ok, detail) => log.push(result(name, ok, detail));
  const equal = (name, got, want) =>
    check(name, JSON.stringify(got) === JSON.stringify(want), `${JSON.stringify(got)}, wanted ${JSON.stringify(want)}`);
  const context = await browser.newContext({ viewport: SIZES[device], hasTouch: device === 'phone', serviceWorkers: 'block' });
  const page = await context.newPage();
  page.setDefaultTimeout(9000);
  const problems = [];
  watch(page, problems);
  const h = helpers(page);
  const { tap, press, fill, text, go, see, settle, radio } = h;

  const pick2024 = () => fill('calc-year', 2024);
  const fits = async (path) => {
    await go(path);
    await settle();
    const wide = await page.evaluate(() => {
      const w = window.innerWidth;
      if (document.documentElement.scrollWidth <= w) return [];
      return [...document.querySelectorAll('*')]
        .filter((e) => e.getBoundingClientRect().right > w + 0.5)
        .slice(-3)
        .map(
          (e) =>
            `${e.getAttribute('aria-label') ?? e.textContent.slice(0, 40)} ends at ${Math.round(e.getBoundingClientRect().right)}`
        );
    });
    equal(path, wide, []);
  };

  const deen = [
    [
      'Opening and the home screen',
      async () => {
        const opening = page.locator('[data-testid="opening"]');
        const shown = async (x) => (await page.locator(`[data-testid="${x}"]:visible`).count()) > 0;
        const path = () => page.url().replace(base, '');
        const atHome = async (name) => {
          await h.id('home-deen').waitFor();
          await settle(500);
          equal(
            name,
            [path(), await opening.count(), await shown('home-wellness'), await shown('tab-deen')],
            ['/', 0, true, false]
          );
        };
        await page.goto(`${base}/`);
        await opening.waitFor({ timeout: 25_000 });
        equal('the opening shows the name', (await opening.innerText()).replace(/\s+/g, ' '), 'Trying My Best');
        await opening.waitFor({ state: 'detached' });
        await atHome('then the home screen, without the side menu or the bottom bar');
        const buttons = page.getByRole('button').locator('visible=true');
        equal('with two options and nothing else', await buttons.allInnerTexts(), ['My Deen', 'My Wellness']);
        equal('each shows its picture, in full quality', await h.homePictures(), [1672, 1672]);
        equal('and no pictures of progress', await page.locator('[data-photo]:visible, [role=tablist]:visible').count(), 0);
        const boxes = await Promise.all(['home-deen', 'home-wellness'].map((x) => h.id(x).boundingBox()));
        check('both are large', Math.min(...boxes.flatMap((b) => [b.width, b.height])) >= 300, JSON.stringify(boxes));
        const [deen, wellness] = boxes;
        if (device === 'phone') check('one above the other', wellness.y > deen.y + deen.height && wellness.x === deen.x);
        else check('side by side', wellness.x > deen.x + deen.width && wellness.y === deen.y);

        await page.reload();
        await atHome('refreshing the page does not repeat the opening');
        await tap('home-deen');
        equal(
          'My Deen opens its dashboard',
          [await h.opened('My Deen'), path(), await shown('salah-ring')],
          ['My Deen', '/deen', true]
        );
        await page.goBack();
        await atHome('the browser’s back button returns home');
        await tap('home-wellness');
        equal(
          'My Wellness opens its dashboard',
          [await h.opened('My Wellness'), path(), await shown('ring-workouts')],
          ['My Wellness', '/wellness', true]
        );
        await page.reload();
        await h.id('ring-food').waitFor();
        equal('refreshing stays on the dashboard', [path(), await h.title()], ['/wellness', 'My Wellness']);
        await tap('go-home');
        await atHome('the Home button returns home');

        await h.id('home-deen').focus();
        await page.keyboard.press('Enter');
        await settle(700);
        equal('the keyboard works too', path(), '/deen');
        await tap('record-salah');
        await settle();
        await tap('go-home');
        await atHome('Home also works from an inner page');
        // Browsers forget the earlier steps when a page is refreshed, so here Back may stay on the home screen once.
        await page.goBack();
        await settle();
        check('Back does not return to an old page', ['about:blank', `${base}/`].includes(page.url()), page.url());

        await page.goto('about:blank');
        await page.goto(`${base}/`);
        await atHome('opening the address again in the same tab goes straight home');
        await tap('home-deen');
        await tap('record-salah');
        await tap('go-home');
        await atHome('Home closes everything that was open');
        await page.goBack();
        await settle();
        equal('so Back then leaves the app', page.url(), 'about:blank');

        await go('/deen/qada');
        equal('a link opens its page directly', [path(), await h.title()], ['/deen/qada', 'Qada']);
        await tap('go-home');
        await atHome('and Home works from there');

        await page.goto(`${base}/index.html`);
        await atHome('the address of the file opens the home screen');
        await page.goto(`${base}/not-a-page`);
        check('a wrong address is explained', await see('This page does not exist'));
        await press('Go to the home screen');
        await atHome('and leads home');
      },
    ],

    [
      'Opening with less motion, and skipping it',
      async () => {
        const calm = await browser.newContext({ viewport: SIZES[device], reducedMotion: 'reduce', serviceWorkers: 'block' });
        const first = await calm.newPage();
        watch(first, problems);
        const moves = () =>
          first.locator('[data-testid="opening"]').evaluate((e) =>
            [...e.querySelectorAll('*')].map((x) => {
              const { opacity, transform, strokeDashoffset } = getComputedStyle(x);
              return [opacity, transform, strokeDashoffset].join();
            })
          );
        await first.goto(`${base}/`);
        await first.locator('[data-testid="opening"]').waitFor({ timeout: 25_000 });
        await first.waitForTimeout(150);
        const before = await moves();
        await first.waitForTimeout(300);
        equal('nothing moves', await moves(), before);
        check(
          'and the name can be read',
          before.every((x) => x.startsWith('1,'))
        );
        await first.locator('[data-testid="opening"]').waitFor({ state: 'detached' });
        await first.locator('[data-testid="home-wellness"]').click();
        await first.locator('[data-testid="ring-workouts"]').waitFor();
        await calm.close();

        const quick = await browser.newContext({ viewport: SIZES[device], serviceWorkers: 'block' });
        const second = await quick.newPage();
        await second.goto(`${base}/`);
        await second.locator('[data-testid="opening"]').waitFor({ timeout: 25_000 });
        const start = Date.now();
        await second.mouse.click(60, 60);
        await second.locator('[data-testid="opening"]').waitFor({ state: 'detached' });
        check('a tap skips the opening', Date.now() - start < 1200, `${Date.now() - start} ms`);
        check('without choosing anything', second.url() === `${base}/`, second.url());
        await quick.close();
      },
    ],

    [
      'Moving between the home screen and a section',
      async () => {
        const path = () => page.url().replace(base, '');
        const change = (action) => handover(page, action);
        const middle = async (x) => {
          const b = await h.id(x).boundingBox();
          return [b.x + b.width / 2, b.y + b.height / 2];
        };
        const smooth = (name, s) =>
          check(name, s.empty === 0 && s.between >= 4 && s.rise >= 8 && s.time >= 300 && s.time <= 900, JSON.stringify(s));
        const ready = async (p) => {
          await p.goto(`${base}/`);
          await p.locator('[data-testid="home-deen"]').waitFor({ state: 'attached', timeout: 25_000 });
          await p.locator('[data-testid="opening"]').waitFor({ state: 'detached' });
          await p.waitForTimeout(1000);
        };
        await ready(page);
        const spots = { deen: await middle('home-deen'), wellness: await middle('home-wellness') };

        for (const [i, side, title] of [
          [0, 'deen', 'My Deen'],
          [1, 'wellness', 'My Wellness'],
        ]) {
          const there = await change(() => tap(`home-${side}`));
          smooth(`${title} rises over its photo, without an empty moment`, there);
          check(
            'its photo comes closer, the other one does not',
            there.zoom[i] > 1.08 && there.zoom[1 - i] < 1.05,
            `${there.zoom}`
          );
          equal('the dashboard is complete', [await h.title(), path(), there.left], [title, `/${side}`, 1]);
          const back = await change(() => tap('go-home'));
          smooth('going home is just as smooth', back);
          equal('and ends on the home screen', [path(), back.left], ['/', 0]);
        }

        await page.mouse.dblclick(...spots.deen);
        equal('a double tap opens the section', await h.opened('My Deen'), 'My Deen');
        await settle(700);
        smooth('the browser’s back button moves the same way', await change(() => page.goBack()));
        equal('and one step back is enough', path(), '/');
        smooth('its forward button too', await change(() => page.goForward()));
        equal('which opens the section again', [await h.title(), path()], ['My Deen', '/deen']);

        const home = await middle('go-home');
        for (const wait of [0, 60, 180]) {
          if (path() === '/') await tap('home-deen');
          await h.opened('My Deen');
          await settle(700);
          await page.mouse.click(...home);
          await page.waitForTimeout(wait);
          await page.mouse.click(...home);
          await settle(900);
          equal(`tapping Home twice, ${wait} ms apart, only goes home`, [path(), await h.title()], ['/', null]);
        }

        for (const wait of [0, 50, 120]) {
          for (const x of ['wellness', 'deen', 'wellness']) {
            await page.mouse.click(...spots[x]);
            await page.waitForTimeout(wait);
          }
          await settle(1000);
          equal(`tapping both cards, ${wait} ms apart, opens the first`, [await h.title(), path()], ['My Wellness', '/wellness']);
          await tap('go-home');
          await settle(900);
        }
        await tap('home-wellness');
        await h.opened('My Wellness');
        await settle(500);
        await tap('go-home');
        await page.waitForTimeout(450);
        await page.mouse.click(...spots.deen);
        equal('a card can be tapped as soon as the home screen is back', await h.opened('My Deen'), 'My Deen');
        await settle(700);
        equal('and the right section stays', [await h.title(), path()], ['My Deen', '/deen']);
        await tap('go-home');
        await settle(700);

        await tap('home-deen');
        await page.waitForURL('**/deen');
        await page.waitForTimeout(120);
        await page.goBack();
        await settle(900);
        equal('going back halfway returns home', [path(), await h.title(), await h.homePictures()], ['/', null, [1672, 1672]]);
        for (let i = 0; i < 6; i++) {
          await page.mouse.click(...spots[i % 2 ? 'deen' : 'wellness']);
          await page.waitForTimeout(90 + i * 45);
          await page.goBack().catch(() => {});
          await page.waitForTimeout(60);
          if (page.url() === 'about:blank') await go('/');
        }
        await settle(900);
        if (path() !== '/') await tap('go-home');
        await settle(900);
        await tap('home-wellness');
        equal('many taps in a row do not break anything', await h.opened('My Wellness'), 'My Wellness');
        await settle(700);

        // An edge swipe on a phone: the browser says that it has already shown the change itself.
        await page.evaluate(() => Object.defineProperty(PopStateEvent.prototype, 'hasUAVisualTransition', { get: () => true }));
        const swipe = await change(() => page.goBack());
        equal('after a swipe nothing moves a second time', [swipe.between, swipe.empty, swipe.left, path()], [0, 0, 0, '/']);
        smooth('and the next tap is smooth again', await change(() => tap('home-deen')));

        await go('/wellness');
        await settle(500);
        smooth('Home is as smooth from a page that was opened by a link', await change(() => tap('go-home')));

        const calm = await browser.newContext({ viewport: SIZES[device], reducedMotion: 'reduce', serviceWorkers: 'block' });
        const still = await calm.newPage();
        watch(still, problems);
        const s = helpers(still);
        await ready(still);
        for (const [name, id] of [
          ['with less motion a section only fades in', 'home-wellness'],
          ['and out', 'go-home'],
        ]) {
          const quick = await handover(still, () => s.tap(id));
          check(
            name,
            quick.empty === 0 && quick.between > 0 && quick.rise === 0 && Math.max(...quick.zoom) < 1.001 && quick.time < 300,
            JSON.stringify(quick)
          );
        }
        await calm.close();
      },
    ],

    [
      'Switches sections',
      async () => {
        await go('/deen');
        equal('starts at My Deen', await h.title(), 'My Deen');
        await tap('tab-wellness');
        equal('My Wellness opens on its dashboard', await h.opened('My Wellness'), 'My Wellness');
        check('no invented numbers on a new device', await see('Not recorded'));
        await tap('tab-deen');
        equal('back to My Deen', await h.opened('My Deen'), 'My Deen');
      },
    ],

    [
      'Salah answers and the Qada total',
      async () => {
        const total = async () => {
          await go('/deen/qada');
          return text('qada-total');
        };
        await go('/deen/salah');
        await tap('fajr-missed');
        check('explains the addition', await see('1 added to your Fajr Qada total'));
        await tap('dhuhr-jamaah');
        await tap('asr-alone');
        await tap('maghrib-qada');
        await settle();
        check('counts recorded prayers', await see('4 of 5 prayers recorded'));
        check('one missed prayer makes the total 1', (await total()).startsWith('1'), await text('qada-total'));
        equal('and only for Fajr', [await text('qada-fajr'), await text('qada-maghrib')], ['1', '0']);

        await go('/deen/salah');
        equal('the answer is still chosen after a reload', await h.id('fajr-missed').getAttribute('aria-checked'), 'true');
        await tap('fajr-missed');
        await tap('fajr-missed');
        await tap('fajr-qada');
        await settle();
        check('choosing "Prayed as qada" leaves the total alone', (await total()).startsWith('1'), await text('qada-total'));
        await go('/deen/salah');
        await tap('fajr-missed');
        await settle();
        check('going back to "Didn’t pray" never adds twice', (await total()).startsWith('1'), await text('qada-total'));
        await go('/deen/salah');
        await tap('fajr-alone');
        check('a correction is explained', await see('Corrected: 1 removed'));
        check('and brings the total back to 0', (await total()).startsWith('0'), await text('qada-total'));
        await go('/deen/salah');
        await tap('isha-missed');
        await see('1 added to your Isha');
        await press('Undo');
        await settle();
        equal('undo clears the answer', await h.id('isha-missed').getAttribute('aria-checked'), 'false');
        check('undo clears the total', (await total()).startsWith('0'), await text('qada-total'));
      },
    ],

    [
      'Past Qada calculator',
      async () => {
        await go('/deen/qada/calculator');
        await tap('calc-fajr');
        await tap('calc-isha');
        await pick2024();
        await settle(500);
        const shown = await text('calc-total');
        check('a leap year has 366 days for each prayer', /732|366/.test(shown), shown);
        await tap('calc-save');
        await settle(600);
        await go('/deen/qada');
        equal('the total went up once', await text('qada-fajr'), '366');
        await go('/deen/qada/calculator');
        await tap('calc-fajr');
        await pick2024();
        await settle(500);
        const again = await text('calc-total');
        check(
          'the same days are not offered again',
          /^0|already|nothing/i.test(again) || /Nothing to add|already/i.test(await page.locator('body').innerText()),
          again
        );
      },
    ],

    [
      'Making up prayers',
      async () => {
        await go('/deen/qada');
        await tap('open-makeup');
        await tap('makeup-fajr');
        await fill('makeup-count', 6);
        await tap('save-makeup');
        await settle(500);
        equal('takes the make-ups off', await text('qada-fajr'), '360');
        equal('and leaves other prayers alone', await text('qada-isha'), '366');
        check('it is in the history', await see(/6 .*Fajr|Fajr.*6/));
        await tap('open-makeup');
        await tap('makeup-fajr');
        await fill('makeup-count', 5000);
        await settle();
        check('cannot make up more than is outstanding', (await h.id('save-makeup').getAttribute('aria-disabled')) === 'true');
        await press('Close');
        await settle();
      },
    ],

    [
      'Qur’an time',
      async () => {
        await go('/deen/quran');
        check('asks the question', await see('How many minutes did you read today?'));
        await fill('quran-minutes', 25);
        await tap('save-quran');
        check('shows it at once', await see('25 minutes of reading saved.'));
        await radio('Listening').click();
        await settle();
        await fill('quran-minutes', 40);
        await tap('save-quran');
        await settle();
        await go('/deen');
        const body = await page.locator('body').innerText();
        check(
          'reading and listening stay apart',
          body.includes('25 min') && body.includes('40 min') && !body.includes('1 h 5 min')
        );
        await go('/deen/details/reading');
        await press(/^Edit 25 min/, false);
        await fill('edit-minutes', 30);
        await tap('save-edit');
        await settle();
        check('an entry can be changed', await see('30 min'));
        await press(/^Delete 30 min/, false);
        await settle();
        check('and deleted', await see('Not recorded'));
        await press('Undo');
        await settle();
        check('and brought back', await see('30 min'));
      },
    ],

    [
      'Dhikr and du’a',
      async () => {
        await go('/deen/dhikr');
        check(
          'starts empty, with no suggestions',
          !(await page.locator('body').innerText()).match(/subhan|alhamd|astagh|allahu/i)
        );
        await tap('add-item');
        await fill('item-name', 'My own dhikr');
        await tap('save-item');
        await settle(500);
        for (let i = 0; i < 3; i++) await press('Add one to My own dhikr');
        equal('counts taps', await text('count-My own dhikr'), '3');
        await go('/deen/dhikr');
        equal('the count is kept', await text('count-My own dhikr'), '3');
        await page.evaluate(() => {
          const add = [...document.querySelectorAll('[aria-label="Add one to My own dhikr"]')].pop();
          for (let i = 0; i < 5; i++) add.click();
          window.location.reload();
        });
        await settle(600);
        await h.id('count-My own dhikr').waitFor();
        equal('also when the page closes right after the last tap', await text('count-My own dhikr'), '8');
        await go('/deen/dua');
        check('du’a has its own list', !(await page.locator('body').innerText()).includes('My own dhikr'));
      },
    ],

    [
      'Personal commitments',
      async () => {
        await go('/deen/commitments');
        await tap('movies-kept');
        await settle();
        equal('one day in a row', (await text('movies-current')).match(/\d+/)?.[0], '1');
        await tap('movies-not');
        await settle();
        equal(
          'changing it corrects both counters',
          [(await text('movies-current')).match(/\d+/)?.[0], (await text('movies-total')).match(/\d+/)?.[0]],
          ['0', '0']
        );
        check('songs is still not recorded', await see('Not recorded'));
        await tap('movies-kept');
        await settle();
      },
    ],
  ];

  const wellness = [
    [
      'Logging a workout',
      async () => {
        await go('/wellness/workouts');
        await tap('log-workout');
        await settle();
        await tap('add-exercise');
        await fill('exercise-search', 'walking');
        await settle(500);
        await press(/^Walking\. Walking/, false);
        await settle(500);
        await fill('item-minutes', 30);
        await fill('item-km', '2.5');
        check('shows the pace', await see('12:00 per km'));
        check('no calorie number without body weight', !(await page.locator('body').innerText()).includes('kcal used'));
        await tap('add-weight');
        await fill('weight', 70);
        await tap('save-weight');
        await settle(500);
        check('an estimate appears and is called an estimate', await see('An estimate from your weight'));
        await tap('add-exercise');
        await fill('exercise-search', 'barbell squat');
        await settle(500);
        await press(/^Barbell squat/i, false);
        await settle(500);
        await page.locator('[data-testid="reps-0"]:visible').last().fill('10');
        await page.locator('[data-testid="kg-0"]:visible').last().fill('40');
        await page.locator('[data-testid="add-set"]:visible').last().click();
        await settle();
        equal(
          'a new set starts with the last numbers',
          await page.locator('[data-testid="kg-1"]:visible').last().inputValue(),
          '40'
        );
        await page.reload();
        await settle(1200);
        equal(
          'an unsaved workout survives a reload',
          await page.locator('[data-testid="kg-1"]:visible').last().inputValue(),
          '40'
        );
        await fill('workout-notes', 'Felt good');
        await fill('total-minutes', 10);
        check('the total cannot be shorter than its parts', await see('This is shorter than your exercises'));
        await fill('total-minutes', 50);
        await tap('save-workout');
        await settle(700);
        equal('returns to Workouts', await h.title(), 'Workouts');
        check('the workout is listed', await see('Walking, Barbell squat'));
        await page.getByText('Walking, Barbell squat').locator('visible=true').first().click();
        await settle(500);
        check('with its sets', await see('2 sets: 10 × 40 kg, 10 × 40 kg'));
        check('and notes', await see('Felt good'));
        await tap('edit-workout');
        await settle(600);
        await fill('item-km', '3');
        await tap('save-workout');
        await settle(600);
        await go('/wellness');
        const body = await page.locator('body').innerText();
        check('the dashboard uses the edited distance once', body.includes('3 km') && !body.includes('5.5 km'));
        check('and shows time and sets', body.includes('50 min') && body.includes('2 sets') && body.includes('20 reps'));
        await go('/wellness/details/running');
        check('running stays "Not recorded"', await see('No running distance saved for these dates.'));
      },
    ],

    [
      'Own exercise',
      async () => {
        await go('/wellness/workouts/library');
        await fill('exercise-search', 'zzz rope climb');
        await settle(500);
        check('says when nothing is found', await see('Nothing found for'));
        await tap('add-own-exercise');
        await fill('exercise-name', 'My rope climb');
        await tap('save-exercise');
        await settle(500);
        await fill('exercise-search', 'rope climb');
        await settle(500);
        check('it can be found', await see('My rope climb'));
      },
    ],

    [
      'Logging food',
      async () => {
        await go('/wellness/food');
        check('an empty day is not zero', await see('Nothing recorded for this day'));
        await tap('add-food');
        await settle(500);
        await fill('food-search', 'banana');
        await settle(500);
        await press(/^Bananas\./, false);
        await settle(600);
        equal('opens the food', await h.title(), 'Bananas');
        await radio('Grams').click();
        await fill('quantity', 200);
        await settle();
        check('works out 200 g', await see('178 kcal'));
        await radio('Breakfast').click();
        await tap('save-food');
        await settle(700);
        equal('returns to Food', await h.title(), 'Food');
        check('the entry is there', await see('200 g'));
        await page.getByText('200 g').locator('visible=true').first().click();
        await settle(400);
        await fill('edit-quantity', 100);
        await tap('save-food-edit');
        await settle(500);
        check('editing the amount changes the calories', await see('89 kcal'));
      },
    ],

    [
      'Own food with unknown values',
      async () => {
        await go('/wellness/food/own');
        await fill('own-name', 'Family soup');
        await fill('own-serving', '1 bowl');
        await fill('own-kcal', 210);
        await tap('save-own-food');
        await settle(700);
        equal('opens the new food', await h.title(), 'Family soup');
        check('unknown values say so', await see('No data'));
        await tap('save-food');
        await settle(600);
        await go('/wellness/details/calories');
        check('totals add both foods', await see('299 kcal'));
        await radio('Protein').click();
        await settle();
        check('and say what is missing', await see('1 entry has no value for protein'));
      },
    ],
  ];

  deen.push(
    [
      'Periods and calendars',
      async () => {
        await go('/deen/details/salah');
        for (const m of ['Week', 'Year', 'Month']) {
          await radio(m).click();
          await settle();
        }
        await radio('Custom').click();
        await settle();
        await press('Show these dates');
        await settle();
        check('custom dates work', await see('of 30 days'));
        await press('Earlier');
        await settle();
        check('an earlier period has no records', (await page.locator('body').innerText()).includes('0 of 30 days'));
      },
    ],

    [
      'Nothing is wider than the screen',
      async () => {
        for (const p of ['/', '/deen', '/deen/salah', '/deen/qada', '/deen/qada/calculator', '/account']) await fits(p);
      },
    ]
  );
  wellness.push([
    'Photos',
    async () => {
      /** Scrolls down the page and returns the photos that are missing, and how many were seen. */
      const look = async (path, scrolls = 3) => {
        await go(path);
        const seen = new Set();
        const broken = new Set();
        for (let i = 0; i <= scrolls; i++) {
          await settle(500);
          const shown = await page.locator('[data-photo]:visible').evaluateAll((all) =>
            all
              .filter((e) => {
                const r = e.getBoundingClientRect();
                return r.bottom > 0 && r.top < window.innerHeight;
              })
              .map((e) => {
                const images = [...e.querySelectorAll('img')];
                const right = images.every((i) => i.naturalWidth > 0 && i.src.endsWith(`/${e.dataset.photo}.webp`));
                return [e.dataset.photo, right, images.length];
              })
          );
          for (const [name, right] of shown) (seen.add(name), right || broken.add(name));
          await page.mouse.move(SIZES[device].width / 2 + 100, 500);
          await page.mouse.wheel(0, 2500);
        }
        return { seen: [...seen], broken: [...broken] };
      };
      for (const [path, least] of [
        ['/wellness', 6],
        ['/wellness/food/library', 15],
        ['/wellness/workouts/library', 6],
        ['/account/photos', 10],
      ]) {
        const { seen, broken } = await look(path);
        check(`${path} shows its photos`, seen.length >= least && !broken.length, `${seen.length} seen, missing: ${broken}`);
      }
      for (const [path, name] of [
        ['/wellness/food/item/usda:09003', 'apple'],
        ['/wellness/workouts/exercise/ex:barbell-squat', 'barbell'],
      ]) {
        const { seen, broken } = await look(path, 0);
        equal(`${path} shows the right photo`, [seen, broken], [[name], []]);
      }
      const large = page.locator('[data-photo="barbell"] img[src*="/large/"]').first();
      check('one item gets a sharp photo', (await large.evaluate((i) => i.naturalWidth)) === 480);
      await go('/wellness/food/item/usda:09002');
      check('a similar photo is explained', await see('The photo shows a similar food.'));

      // Records from before the app had photos hold the old picture names.
      const date = await page.evaluate(() => new Date().toLocaleDateString('en-CA'));
      const totals = { kcal: 50, protein: 1, carbs: 10, fat: 1, fibre: null, sugar: null, salt: null };
      const old = [
        ['breakfast', 'Old apple', 'red-apple', 'apple.webp'],
        ['lunch', 'Old own food', 'fork-and-knife-with-plate', 'place-setting.webp'],
        ['dinner', 'From a newer app', 'not-known-yet', 'place-setting.webp'],
      ];
      const save = (remove) =>
        seedPage(
          page,
          old.map(([meal, name, art], i) => ({
            id: `foodLog:old${i}`,
            kind: 'foodLog',
            updatedAt: i + 1,
            dirty: true,
            data: remove
              ? null
              : {
                  date,
                  meal,
                  foodId: `old:${i}`,
                  name,
                  art,
                  quantity: 1,
                  unitLabel: 'serving',
                  grams: 100,
                  addedAt: i + 1,
                  totals,
                },
          }))
        );
      await save(false);
      await go('/wellness/food');
      await see('Old apple');
      for (const [, name, art, file] of old) {
        const image = page
          .getByRole('button', { name: new RegExp(name) })
          .locator('[data-photo] img')
          .first();
        await image.scrollIntoViewIfNeeded();
        await settle(400);
        const shown = await image.evaluate((i) => [i.src.split('/').pop(), i.naturalWidth]);
        equal(`a saved record with the picture "${art}" shows a photo`, shown, [file, 160]);
      }
      // The unknown name is a missing file on purpose, so it does not count as a browser error.
      await save(true);
      await go('/wellness');
      problems.splice(0, problems.length, ...problems.filter((p) => !/404/.test(p)));
    },
  ]);
  wellness.push([
    'Nothing is wider than the screen',
    async () => {
      for (const p of ['/wellness', '/wellness/workouts', '/wellness/food', '/wellness/food/library']) await fits(p);
    },
  ]);

  for (const [name, step] of part === 'My Deen' ? deen : wellness) {
    if (process.env.ONLY && !name.includes(process.env.ONLY)) continue;
    log.push(`\n${name}`);
    try {
      await step();
    } catch (e) {
      check(name, false, e.message.split('\n').slice(0, 3).join(' '));
      if (process.env.SHOTS) await page.screenshot({ path: `${process.env.SHOTS}/${device}-${name.replace(/\W+/g, '-')}.png` });
    }
  }
  equal('no browser errors', [...new Set(problems)], []);
  await context.close();
  console.log(log.join('\n'));
};

const sizes = process.argv[2] ? [process.argv[2]] : ['phone', 'desktop'];
await Promise.all(sizes.flatMap((d) => [run(d, 'My Deen'), run(d, 'My Wellness')]));
await browser.close();
finish();
