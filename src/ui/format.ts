/** 1234.5 becomes "1,234.5". At most one decimal, and none when it is a whole number. */
export function formatNumber(n: number, decimals = 1): string {
  const rounded = Math.round(n * 10 ** decimals) / 10 ** decimals;
  const [whole, part] = String(rounded).split('.');
  const grouped = whole.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  return part ? `${grouped}.${part}` : grouped;
}

export const plural = (n: number, one: string, many = `${one}s`) => `${formatNumber(n)} ${n === 1 ? one : many}`;

/** 95 becomes "1 h 35 min". */
export function formatMinutes(total: number): string {
  const m = Math.round(total);
  if (m < 60) return `${m} min`;
  const h = Math.floor(m / 60);
  return m % 60 ? `${formatNumber(h)} h ${m % 60} min` : `${formatNumber(h)} h`;
}

export const formatKm = (km: number) => `${formatNumber(km, 2)} km`;

/** Joins words the way people do: "Fajr, Asr and Isha". */
export const listWords = (words: string[]) =>
  words.length < 2 ? (words[0] ?? '') : `${words.slice(0, -1).join(', ')} and ${words[words.length - 1]}`;
