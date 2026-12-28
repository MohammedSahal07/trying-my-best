import { createRequire } from 'node:module';

/** Playwright from this project if it is installed here, otherwise from the computer. */
async function load() {
  try {
    return (await import('playwright')).default ?? (await import('playwright'));
  } catch {
    return createRequire('/')('playwright');
  }
}
export const { chromium, devices } = await load();
export const base = process.env.APP_URL ?? 'http://localhost:8081';

export const SIZES = {
  phone: { width: 390, height: 844 },
  desktop: { width: 1366, height: 860 },
};

let failed = 0;
let passed = 0;
/** Counts one result and returns the line to print. */
export function result(name, ok, detail = '') {
  if (ok) passed++;
  else failed++;
  return `${ok ? 'ok  ' : 'FAIL'} ${name}${ok || detail === '' ? '' : ` (got: ${detail})`}`;
}
export function finish() {
  console.log(`\n${passed} passed, ${failed} failed`);
  process.exitCode = failed ? 1 : 0;
}

/** Shortcuts that only look at what is really visible, because earlier screens stay in the page. */
export function helpers(page) {
  const id = (x) => page.locator(`[data-testid="${x}"]:visible`).first();
  const button = (name, exact = true) => page.getByRole('button', { name, exact }).locator('visible=true').first();
  /** The title that is really on top, not one from a screen underneath. */
  const title = () =>
    page.evaluate(() => {
      for (const el of document.querySelectorAll('h1,[role=heading][aria-level="1"]')) {
        const r = el.getBoundingClientRect();
        if (r.width && el.contains(document.elementFromPoint(r.x + 6, r.y + r.height / 2))) return el.textContent;
      }
      return null;
    });
  /** The width of the two pictures of the home screen as they were loaded, 0 for one that is missing. */
  const homePictures = async () => {
    await page.waitForTimeout(600);
    return page.evaluate(() =>
      ['deen', 'wellness'].map((x) => {
        const picture = document.querySelector(`[data-testid="picture-${x}"]`);
        const seen = picture && getComputedStyle(picture.parentElement).opacity === '1';
        return seen ? (picture.querySelector('img')?.naturalWidth ?? 0) : 0;
      })
    );
  };
  return {
    id,
    homePictures,
    button,
    tap: (x) => id(x).click(),
    press: (name, exact) => button(name, exact).click(),
    radio: (name) => page.getByRole('radio', { name, exact: true }).locator('visible=true').first(),
    text: async (x) => (await id(x).innerText()).replace(/\s+/g, ' ').trim(),
    fill: (x, v) => id(x).fill(String(v)),
    see: (t, timeout = 6000) =>
      page
        .getByText(t)
        .locator('visible=true')
        .first()
        .waitFor({ timeout })
        .then(
          () => true,
          () => false
        ),
    go: async (path) => {
      await page.goto(base + path, { waitUntil: 'load' });
      await page.getByRole('heading', { level: 1 }).first().waitFor({ timeout: 25_000 });
    },
    title,
    /** Waits up to four seconds for a screen to open. Returns the title that is on top then. */
    opened: async (wanted) => {
      for (let i = 0; i < 40 && (await title()) !== wanted; i++) await page.waitForTimeout(100);
      return title();
    },
    settle: (ms = 350) => page.waitForTimeout(ms),
  };
}

/** Collects anything the browser complains about, so a silent crash fails the run. */
export function watch(page, problems) {
  page.on('pageerror', (e) => problems.push(`crash: ${e.message.slice(0, 300)}`));
  page.on('console', (m) => m.type() === 'error' && problems.push(m.text().slice(0, 300)));
}
