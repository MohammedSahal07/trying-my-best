/*
 * Runs after `expo export`. Turns the website in dist/ into an installable app that opens offline:
 *   manifest.webmanifest   name, colours and icons used when the app is installed
 *   sw.js                  keeps a copy of the app on the device
 *   404.html               lets GitHub Pages open links to pages inside the app
 */
import { createHash } from 'node:crypto';
import { copyFileSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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
const files = walk(dist)
  .map((f) => relative(dist, f).split(sep).join('/'))
  .filter((f) => !/\.map$|^sw\.js$|^404\.html$|^metadata\.json$|^\.nojekyll$/.test(f))
  .sort();
const hash = createHash('sha256');
for (const f of files) hash.update(f).update(readFileSync(join(dist, f)));
const version = hash.digest('hex').slice(0, 12);

writeFileSync(
  join(dist, 'sw.js'),
  `// Made by scripts/build-pwa.mjs. Holds a copy of the app, never of your records.
const BASE = ${JSON.stringify(base)};
const CACHE = 'trying-my-best-${version}';
const FILES = ${JSON.stringify(files.map((f) => `${base}/${f}`))};

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))));
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith('trying-my-best-') && k !== CACHE).map((k) => caches.delete(k))))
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
  event.respondWith(caches.match(request, { ignoreSearch: true }).then((hit) => hit || fetch(request)));
});
`
);

copyFileSync(indexPath, join(dist, '404.html'));
writeFileSync(join(dist, '.nojekyll'), '');
const size = files.reduce((n, f) => n + readFileSync(join(dist, f)).length, 0);
console.log(
  `Ready: ${files.length} files, ${(size / 1024 / 1024).toFixed(1)} MB, version ${version}${base ? `, for ${base}` : ''}`
);
