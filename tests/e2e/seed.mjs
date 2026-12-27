/** Test data for browser checks. Never part of the app itself. */
const DAY = 86_400_000;
const iso = (t) => new Date(t).toISOString().slice(0, 10);
const PRAYERS = ['fajr', 'dhuhr', 'asr', 'maghrib', 'isha'];

export function sampleRecords(todayStr, days = 80) {
  const today = Date.parse(todayStr);
  let seed = 7;
  const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const out = [];
  let at = today - days * DAY;
  const add = (kind, id, data) => out.push({ id, kind, data, updatedAt: ++at, dirty: true });

  const items = [
    ['dhikr', 'dhikr:1', 'SubhanAllah'],
    ['dhikr', 'dhikr:2', 'أستغفر الله'],
    ['dua', 'dua:1', 'Morning du’a'],
  ];
  items.forEach(([type, id, name]) => add('tallyItem', id, { type, name, addedAt: ++at }));

  for (let i = days; i >= 0; i--) {
    const date = iso(today - i * DAY);
    if (rnd() < 0.9)
      for (const p of PRAYERS) {
        const r = rnd();
        if (i === 0 && (p === 'maghrib' || p === 'isha')) continue;
        const status = r < 0.42 ? 'jamaah' : r < 0.86 ? 'alone' : r < 0.93 ? 'qada' : r < 0.97 ? 'missed' : null;
        if (!status) continue;
        const since = ++at;
        add('salah', `salah:${date}:${p}`, {
          date,
          prayer: p,
          status,
          since,
          ...(status === 'missed' ? { missedAt: since } : {}),
        });
      }
    if (rnd() < 0.7) add('quran', `quran:r${i}`, { type: 'read', date, minutes: 5 + Math.round(rnd() * 40), addedAt: ++at });
    if (rnd() < 0.4) add('quran', `quran:l${i}`, { type: 'listen', date, minutes: 10 + Math.round(rnd() * 50), addedAt: ++at });
    for (const [type, id] of items)
      if (rnd() < 0.6)
        add('tallyCount', `count:${id}:${date}`, {
          type,
          itemId: id,
          date,
          count: type === 'dhikr' ? 33 * (1 + Math.floor(rnd() * 3)) : 1 + Math.floor(rnd() * 3),
        });
    if (rnd() < 0.85) add('commitment', `commitment:movies:${date}`, { key: 'movies', date, kept: rnd() < 0.85 });
    if (rnd() < 0.8) add('commitment', `commitment:songs:${date}`, { key: 'songs', date, kept: rnd() < 0.8 });
    if (rnd() < 0.5) {
      const run = rnd() < 0.5;
      add('workout', `workout:${i}`, {
        date,
        addedAt: ++at,
        items: run
          ? [
              {
                exerciseId: 'act:running',
                name: 'Running',
                group: 'running',
                art: 'running-shoe',
                minutes: 25 + Math.round(rnd() * 20),
                distanceKm: 3 + Math.round(rnd() * 40) / 10,
                kcalEstimate: 300,
              },
            ]
          : [
              {
                exerciseId: 'act:walking',
                name: 'Walking',
                group: 'walking',
                art: 'running-shoe',
                minutes: 30,
                distanceKm: 2.6,
                kcalEstimate: 130,
              },
              {
                exerciseId: 'ex:decline-push-up',
                name: 'Decline push-up',
                group: 'bodyweight',
                art: 'mat',
                minutes: 10,
                sets: [{ reps: 12 }, { reps: 10 }, { reps: 8 }],
              },
            ],
      });
    }
    if (rnd() < 0.75)
      for (const [meal, name, art, kcal, protein, carbs, fat, foodId] of [
        ['breakfast', 'Oats, cooked with water', 'bowl-with-spoon', 180, 6, 31, 3, 'usda:08121'],
        ['lunch', 'Dal tadka', 'curry-rice', 320, 17, 44, 8, 'dish:dal-tadka'],
        ['drink', 'Karak tea', 'hot-beverage', 45, null, 6, 1, 'dish:karak-tea'],
      ])
        if (rnd() < 0.85)
          add('foodLog', `foodLog:${i}:${meal}`, {
            date,
            meal,
            foodId,
            name,
            art,
            quantity: 1,
            unitLabel: 'serving',
            grams: 200,
            estimate: meal === 'lunch',
            addedAt: ++at,
            totals: { kcal, protein, carbs, fat, fibre: null, sugar: null, salt: null },
          });
  }
  add('profile', 'profile', { weightKg: 70, weekStart: 1 });
  return out;
}

/** Writes rows straight into the browser's database for this site, then the page can be reloaded. */
export async function seedPage(page, recs, space = 'local') {
  await page.evaluate(
    ({ recs, space }) =>
      new Promise((resolve, reject) => {
        const req = indexedDB.open('trying-my-best', 1);
        req.onupgradeneeded = () =>
          req.result.createObjectStore('records', { keyPath: ['space', 'id'] }).createIndex('space', 'space');
        req.onerror = () => reject(req.error);
        req.onsuccess = () => {
          const tx = req.result.transaction('records', 'readwrite');
          recs.forEach((r) => tx.objectStore('records').put({ ...r, space }));
          tx.oncomplete = () => (req.result.close(), resolve());
          tx.onerror = () => reject(tx.error);
        };
      }),
    { recs, space }
  );
}
