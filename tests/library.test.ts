import { describe, expect, it } from 'vitest';
import exercises from '../src/library/exercise-list.json';
import steps from '../src/library/exercise-steps.json';
import foods from '../src/library/food-list.json';
import { POPULAR_EXERCISES, POPULAR_FOODS, usualFirst } from '../src/library/popular';
import { searchList } from '../src/library/search';
import { ART } from '../src/ui/art-data';

const foodNames = (q: string) =>
  searchList(
    foods as { id: string; name: string; words?: string; category: string; places?: string[] }[],
    q,
    (f) => [f.words, f.category, ...(f.places ?? [])],
    new Set(POPULAR_FOODS)
  ).map((f) => f.name);
const exerciseNames = (q: string) =>
  searchList(
    exercises as { id: string; name: string; words?: string; group: string; equipment?: string }[],
    q,
    (e) => [e.words, e.group, e.equipment],
    new Set(POPULAR_EXERCISES)
  ).map((e) => e.name);

describe('libraries', () => {
  it('has only known pictures, unique ids and every popular item', () => {
    const f = new Set(foods.map((x) => x.id));
    const e = new Set(exercises.map((x) => x.id));
    expect(f.size).toBe(foods.length);
    expect(e.size).toBe(exercises.length);
    expect(POPULAR_FOODS.filter((id) => !f.has(id))).toEqual([]);
    expect(POPULAR_EXERCISES.filter((id) => !e.has(id))).toEqual([]);
    expect([...foods, ...exercises].filter((x) => !(x.art in ART)).map((x) => x.name)).toEqual([]);
  });

  it('keeps meat, alcohol and gelatine out of the built-in food list', () => {
    const forbidden =
      /\b(pork|bacon|ham|lard|gelatin|gelatine|wine|beer|rum|brandy|liqueur|whisky|chicken|beef|lamb|mutton|turkey|veal|duck(?! egg)|goose(?! egg)|sausage|salami|pepperoni|shrimp|crab|lobster|(?<!vegetable )oyster(?! mushroom))\b/i;
    const hits = foods.filter(
      (f) => forbidden.test(f.name) || ('made' in f && (f.made as string[] | undefined)?.some((m) => forbidden.test(m)))
    );
    expect(hits.map((h) => h.name)).toEqual([]);
  });

  it('never has a negative number or more macronutrients than weight', () => {
    for (const f of foods) {
      const [kcal, protein, carbs, fat] = f.n as (number | null)[];
      expect(f.n.length, f.name).toBe(7);
      for (const v of f.n) expect(v == null || v >= 0, f.name).toBe(true);
      expect(kcal, f.name).not.toBeNull();
      expect((protein ?? 0) + (carbs ?? 0) + (fat ?? 0), f.name).toBeLessThanOrEqual(103);
      for (const [, g] of f.portions as [string, number][]) expect(g, f.name).toBeGreaterThan(0);
    }
  });

  it('finds everyday words', () => {
    expect(foodNames('banana')[0]).toBe('Bananas');
    expect(foodNames('eggs')[0]).toMatch(/^Egg/);
    expect(foodNames('rice')[0]).toBe('White rice, long-grain, cooked');
    expect(foodNames('bread')[0]).toMatch(/bread, homemade/);
    expect(foodNames('milk')[0]).toBe('Milk, whole');
    expect(foodNames('dal')[0]).toMatch(/^Dal/i);
    expect(foodNames('biriyani').length + foodNames('biryani').length).toBeGreaterThan(0);
    expect(foodNames('Türkiye').length + foodNames('turkey').length).toBeGreaterThan(0);
    expect(foodNames('zzzz')).toEqual([]);
    expect(exerciseNames('push up').length).toBeGreaterThan(3);
    expect(exerciseNames('walk')[0]).toBe('Walking');
    expect(exerciseNames('squat')[0]).toMatch(/squat/i);
    expect(exerciseNames('dumbbell curl')[0]).toMatch(/dumbbell/i);
  });

  it('puts own and recent items before popular ones', () => {
    const all = [{ id: 'a' }, { id: 'b' }, { id: 'c', custom: true }, { id: 'd' }];
    expect(usualFirst(all, ['d', 'gone'], ['b']).map((x) => x.id)).toEqual(['d', 'c', 'b', 'a']);
  });

  it('has steps only for exercises that exist', () => {
    const ids = new Set(exercises.map((x) => x.id));
    expect(Object.keys(steps).filter((id) => !ids.has(id))).toEqual([]);
  });
});
