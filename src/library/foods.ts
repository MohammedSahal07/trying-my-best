import { useEffect, useMemo, useState } from 'react';
import { scaleNutrients } from '@/core/totals';
import type { Nutrients } from '@/core/types';
import { useTable } from '@/data/store';
import { formatNumber } from '@/ui/format';
import { POPULAR_FOODS } from './popular';
import { searchList } from './search';

type Row = {
  id: string;
  name: string;
  category: string;
  art: string;
  /** Per 100 g: energy, protein, carbohydrate, fat, fibre, sugars, salt. null = the source has no value. */
  n: (number | null)[];
  portions: [string, number][];
  words?: string;
  places?: string[];
  estimate?: boolean;
  made?: string[];
  near?: boolean;
};

/** One way to measure a food, with the nutrients in exactly one of it. */
export type Unit = { key: string; label: string; grams: number | null; one: Nutrients };

export type Food = {
  id: string;
  name: string;
  category: string;
  art: string;
  units: Unit[];
  per100: Nutrients | null;
  words?: string;
  places?: string[];
  /** Worked out from ingredients, or typed in by the user. */
  estimate: boolean;
  made?: string[];
  custom?: boolean;
  /** The photo shows a similar food, because no licensed photo of this one was found. */
  near?: boolean;
};

export const FOOD_CATEGORIES = [
  'Rice dishes',
  'Breads',
  'Curries and stews',
  'Beans and lentils',
  'Vegetable dishes',
  'Fish',
  'Dairy and eggs',
  'Noodles and pasta',
  'Soups',
  'Salads and sides',
  'Dips and spreads',
  'Breakfast',
  'Snacks',
  'Sweets',
  'Fruit',
  'Vegetables',
  'Grains and cereals',
  'Nuts and seeds',
  'Drinks',
  'Oils and fats',
  'Sweeteners and spreads',
  'Herbs and spices',
] as const;

const KEYS = ['kcal', 'protein', 'carbs', 'fat', 'fibre', 'sugar', 'salt'] as const;

/** The unit that lets people type an exact weight. */
export const GRAMS = 'g';
/** One gram, without rounding, so that 250 g is worked out correctly. */
const exact = (per100: Nutrients) =>
  Object.fromEntries(KEYS.map((k) => [k, per100[k] == null ? null : per100[k] / 100])) as Nutrients;

/** "250 g", "1 cup" or "2 × 1 cup". */
export const amountText = (quantity: number, unitLabel: string) =>
  unitLabel === GRAMS
    ? `${formatNumber(quantity, 1)} g`
    : quantity === 1
      ? unitLabel
      : `${formatNumber(quantity, 2)} × ${unitLabel}`;

function fromRow(r: Row): Food {
  const per100 = Object.fromEntries(KEYS.map((k, i) => [k, r.n[i]])) as Nutrients;
  const unit = (label: string, grams: number): Unit => ({ key: label, label, grams, one: scaleNutrients(per100, grams / 100) });
  return {
    id: r.id,
    name: r.name,
    category: r.category,
    art: r.art,
    per100,
    words: r.words,
    places: r.places,
    made: r.made,
    near: r.near,
    estimate: r.estimate ?? false,
    units: [...r.portions.map(([label, grams]) => unit(label, grams)), { ...unit(GRAMS, 1), one: exact(per100) }],
  };
}

let list: Food[] | null = null;
let loading: Promise<Food[]> | null = null;
export function loadFoods(): Promise<Food[]> {
  loading ??= import('./food-list.json')
    .then((m) => (list = (m.default as unknown as Row[]).map(fromRow)))
    .catch((e: unknown) => {
      loading = null;
      throw e;
    });
  return loading;
}

export function useFoods(): { all: Food[] | null; failed: boolean; retry: () => void } {
  const [items, setItems] = useState(list);
  const [failed, setFailed] = useState(false);
  const [turn, setTurn] = useState(0);
  const custom = useTable('customFood');
  useEffect(() => {
    let live = true;
    loadFoods().then(
      (l) => live && setItems(l),
      () => live && setFailed(true)
    );
    return () => {
      live = false;
    };
  }, [turn]);
  const all = useMemo(
    () =>
      items && [
        ...Object.entries(custom).map(([id, c]): Food => ({
          id,
          name: c.name,
          category: c.drink ? 'Drinks' : 'My own foods',
          art: c.drink ? 'water' : 'place-setting',
          units: [{ key: 'own', label: c.servingLabel, grams: c.servingGrams, one: c.perServing }],
          per100: null,
          estimate: false,
          custom: true,
        })),
        ...items,
      ],
    [items, custom]
  );
  return {
    all,
    failed,
    retry: () => {
      setFailed(false);
      setTurn((t) => t + 1);
    },
  };
}

const POPULAR = new Set(POPULAR_FOODS);
export const searchFoods = (all: Food[], text: string) =>
  searchList(all, text, (f) => [f.words, f.category, ...(f.places ?? [])], POPULAR);
