import { existsSync, readdirSync, statSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import PHOTOS from '../data/photos.json';
import exercises from '../src/library/exercise-list.json';
import foods from '../src/library/food-list.json';
import ALIASES from '../src/library/photo-aliases.json';
import credits from '../src/library/photo-credits.json';

describe('photos', () => {
  const names = Object.keys(PHOTOS);
  const file = (folder, name) => `public/photos/${folder}/${name}.webp`;

  it('has a photo for every food, every exercise and every old picture name in saved records', () => {
    const known = new Set(names);
    expect([...foods, ...exercises].filter((x) => !known.has(x.art)).map((x) => x.name)).toEqual([]);
    expect(Object.entries(ALIASES).filter(([old, name]) => known.has(old) || !known.has(name))).toEqual([]);
  });

  it('has a small and a large file for every photo, and no spare files', () => {
    for (const folder of ['small', 'large']) {
      expect(names.filter((n) => !existsSync(file(folder, n)))).toEqual([]);
      expect(readdirSync(`public/photos/${folder}`).filter((f) => !names.includes(f.replace(/\.webp$/, '')))).toEqual([]);
    }
  });

  it('keeps the files light', () => {
    const size = (folder) => names.map((n) => statSync(file(folder, n)).size);
    expect(Math.max(...size('small'))).toBeLessThan(14_000);
    expect(Math.max(...size('large'))).toBeLessThan(90_000);
    expect(size('small').reduce((a, b) => a + b)).toBeLessThan(4_000_000);
  });

  it('names the maker and the original of every photo', () => {
    const credited = credits.flatMap((c) => c.photos).sort();
    expect(credited).toEqual([...names].sort());
    const flickr = credits.filter((c) => c.by && c.page.startsWith('https://www.flickr.com/photos/'));
    const amazon = credits.filter((c) => c.by === 'Amazon.com' && c.page.startsWith('https://amazon-berkeley-objects.'));
    expect(flickr.length + amazon.length).toBe(credits.length);
  });
});
