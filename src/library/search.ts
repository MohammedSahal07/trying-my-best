const plain = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f’'`]/g, '')
    .replace(/[^a-z0-9\u0600-\u06ff]+/g, ' ')
    .trim();

const cache = new WeakMap<object, { name: string; head: string; rest: string }>();

/**
 * Finds items where every typed word matches. A match in the name counts more than a match in other
 * words, and names that start with the text come first. Also accepts simple plurals.
 */
export function searchList<T extends { name: string; id?: string }>(
  list: T[],
  text: string,
  more: (item: T) => (string | undefined)[],
  /** Everyday items, which are listed before rare ones with a similar match. */
  popular?: Set<string>
): T[] {
  const words = plain(text).split(' ').filter(Boolean);
  if (!words.length) return list;
  const query = words.join(' ');
  const scored: { item: T; score: number }[] = [];
  for (const item of list) {
    let t = cache.get(item);
    if (!t)
      cache.set(
        item,
        (t = {
          name: ` ${plain(item.name)} `,
          head: plain(item.name.split(',')[0]),
          rest: ` ${plain(more(item).filter(Boolean).join(' '))} `,
        })
      );
    let score = 0;
    for (const w of words) {
      const short = w.length > 3 && w.endsWith('s') ? w.slice(0, -1) : w;
      if (t.name.includes(` ${w} `) || t.name.includes(` ${short} `) || t.name.includes(` ${short}s `)) score += 6;
      else if (t.name.includes(` ${short}`)) score += 4;
      else if (t.rest.includes(` ${short}`)) score += 2;
      else if (short.length > 2 && t.name.includes(short)) score += 1;
      else {
        score = -1;
        break;
      }
    }
    if (score < 0) continue;
    if (t.name.trim() === query) score += 30;
    else if (t.head === query || t.head === `${query}s` || `${t.head}s` === query) score += 20;
    else if (t.name.startsWith(` ${query} `)) score += 12;
    else if (t.name.startsWith(` ${query}`)) score += 8;
    if (item.id && popular?.has(item.id)) score += 14;
    scored.push({ item, score: score - Math.min(t.name.length, 60) / 60 });
  }
  return scored.sort((a, b) => b.score - a.score).map((s) => s.item);
}
