/*
 * Runs after `expo export`. Turns the website in dist/ into an installable app that opens offline:
 *   manifest.webmanifest   name, colours and icons used when the app is installed
 *   sw.js                  keeps a copy of the app and its small photos on the device
 *   404.html               lets GitHub Pages open links to pages inside the app
 */
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const dist = process.env.DIST ?? 'dist';
const base = (process.env.BASE_PATH ?? '').replace(/\/$/, '');
if (base && !base.startsWith('/')) throw new Error('BASE_PATH must start with a slash, for example /trying-my-best');

/* ---------- Page and manifest ---------- */

const indexPath = join(dist, 'index.html');
writeFileSync(indexPath, readFileSync(indexPath, 'utf8').replaceAll('%BASE%', base));

const icon = (file, sizes, purpose) => ({ src: `${base}/icons/${file}`, sizes, type: 'image/png', purpose });
writeFileSync(
  join(dist, 'manifest.webmanifest'),
  JSON.stringify(
    {
      id: `${base}/`,
      name: 'Trying My Best',
      short_name: 'Trying My Best',
      description: 'A private place to keep track of your Salah, Qur’an, Dhikr, Du’a, workouts and food.',
      lang: 'en',
      start_url: `${base}/`,
      scope: `${base}/`,
      display: 'standalone',
      background_color: '#FFFFFF',
      theme_color: '#FFFFFF',
      categories: ['lifestyle', 'health'],
      icons: [
        icon('icon-192.png', '192x192', 'any'),
        icon('icon-512.png', '512x512', 'any'),
        icon('maskable-512.png', '512x512', 'maskable'),
      ],
      shortcuts: [
        { name: 'Record Salah', url: `${base}/deen/salah` },
        { name: 'Log a workout', url: `${base}/wellness/workouts/log` },
        { name: 'Add food', url: `${base}/wellness/food` },
      ],
    },
    null,
    2
  )
);

/* ---------- Offline copy ---------- */

const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const all = walk(dist)
  .map((f) => relative(dist, f).split(sep).join('/'))
  .filter((f) => !/\.map$|^sw\.js$|^404\.html$|^metadata\.json$|^\.nojekyll$/.test(f))
  .sort();
const files = all.filter((f) => !f.startsWith('photos/'));
const photos = all.filter((f) => f.startsWith('photos/'));
const smallPhotos = photos.filter((f) => f.startsWith('photos/small/'));
const versionOf = (list) => {
  const hash = createHash('sha256');
  for (const f of list) hash.update(f).update(readFileSync(join(dist, f)));
  return hash.digest('hex').slice(0, 12);
};
const version = versionOf(files);
const photoVersion = versionOf(photos);

writeFileSync(
  join(dist, 'sw.js'),
  `// Made by scripts/build-pwa.mjs. Holds a copy of the app, never of your records.
const BASE = ${JSON.stringify(base)};
const CACHE = 'trying-my-best-${version}';
const FILES = ${JSON.stringify(files.map((f) => `${base}/${f}`))};

// Photos have their own store, so a new version of the app does not download them again.
// The small ones are saved with the app. A large one is saved the first time it is looked at.
const PHOTO_CACHE = 'trying-my-best-photos-${photoVersion}';
const PHOTO_FOLDER = BASE + '/photos/';
const SMALL_PHOTOS = ${JSON.stringify(smallPhotos.map((f) => f.slice('photos/small/'.length, -'.webp'.length)))};

/** Saves the small photos, a few at a time. A photo that fails is not a problem: it loads when it is needed. */
async function saveSmallPhotos() {
  const store = await caches.open(PHOTO_CACHE);
  const have = new Set((await store.keys()).map((r) => new URL(r.url).pathname));
  const todo = SMALL_PHOTOS.map((name) => PHOTO_FOLDER + 'small/' + name + '.webp').filter((f) => !have.has(f));
  const next = async () => {
    for (let f = todo.pop(); f; f = todo.pop()) await store.add(f).catch(() => {});
  };
  await Promise.all(Array.from({ length: 12 }, next));
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches
      .open(CACHE)
      .then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' }))))
      .then(() => saveSmallPhotos().catch(() => {}))
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('trying-my-best-') && k !== CACHE && k !== PHOTO_CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

// The page asks for this when the user agrees to update.
self.addEventListener('message', (event) => {
  if (event.data === 'update') self.skipWaiting();
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);
  // Accounts and sync go to another address and are never stored here.
  if (request.method !== 'GET' || url.origin !== self.location.origin) return;
  if (request.mode === 'navigate') {
    event.respondWith(caches.match(BASE + '/index.html').then((page) => page || fetch(request)));
    return;
  }
  if (url.pathname.startsWith(PHOTO_FOLDER)) {
    event.respondWith(
      caches.open(PHOTO_CACHE).then(async (store) => {
        const hit = await store.match(url.pathname);
        if (hit) return hit;
        const fresh = await fetch(request);
        if (fresh.ok) event.waitUntil(store.put(url.pathname, fresh.clone()).catch(() => {}));
        return fresh;
      })
    );
    return;
  }
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)));
});
`
);

copyFileSync(indexPath, join(dist, '404.html'));
writeFileSync(join(dist, '.nojekyll'), '');
const mb = (list) => (list.reduce((n, f) => n + statSync(join(dist, f)).size, 0) / 1024 / 1024).toFixed(1);
console.log(
  `Ready: ${files.length} files, ${mb(files)} MB, and ${smallPhotos.length} small photos, ${mb(smallPhotos)} MB, are kept for offline use. ` +
    `Large photos, loaded when opened: ${mb(photos.filter((f) => !f.startsWith('photos/small/')))} MB. Version ${version}${base ? `, for ${base}` : ''}`
);
