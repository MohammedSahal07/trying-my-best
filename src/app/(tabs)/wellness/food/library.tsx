import { useLocalSearchParams, useRouter } from 'expo-router';
import { useDeferredValue, useMemo, useState } from 'react';
import { View } from 'react-native';
import { ArtTile } from '@/features/wellness/Tile';
import { useFoodLog } from '@/features/wellness/useWellness';
import { FOOD_CATEGORIES, GRAMS, searchFoods, useFoods, type Food } from '@/library/foods';
import { POPULAR_FOODS, usualFirst } from '@/library/popular';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { ChipRow } from '@/ui/ChipRow';
import { formatNumber, plural } from '@/ui/format';
import { useLayout } from '@/ui/layout';
import { ListScreen } from '@/ui/ListScreen';
import { Loading } from '@/ui/Loading';
import { Empty, Row } from '@/ui/Screen';
import { SearchField } from '@/ui/SearchField';
import { Sheet } from '@/ui/Sheet';
import { T } from '@/ui/T';
import { hue } from '@/ui/theme';

/** Calories for a normal portion when there is one, otherwise for 100 g. */
function facts(f: Food): { amount: string; kcal: string } {
  const u = f.units[0];
  const [n, amount] =
    u.key === GRAMS ? [f.per100!, '100 g'] : [u.one, u.grams ? `${u.label}, ${formatNumber(u.grams, 0)} g` : u.label];
  return { amount, kcal: n.kcal == null ? 'No data' : `${formatNumber(n.kcal, 0)} kcal` };
}

export default function FoodLibrary() {
  const { compact } = useLayout();
  const { date, meal } = useLocalSearchParams<{ date?: string; meal?: string }>();
  const router = useRouter();
  const { all, failed, retry } = useFoods();
  const log = useFoodLog();
  const [text, setText] = useState('');
  const [category, setCategory] = useState('all');
  const [place, setPlace] = useState<string | null>(null);
  const [places, setPlaces] = useState(false);
  const query = useDeferredValue(text);

  const recent = useMemo(() => {
    const byId = new Map(all?.map((f) => [f.id, f]));
    return [...new Set(log.map((l) => l.foodId))]
      .map((id) => byId.get(id))
      .filter((f): f is Food => f != null)
      .slice(0, 40);
  }, [log, all]);
  const placeNames = useMemo(() => [...new Set(all?.flatMap((f) => f.places ?? []))].sort(), [all]);
  const shown = useMemo(() => {
    if (!all) return [];
    let list = category === 'recent' ? recent : category === 'all' ? all : all.filter((f) => f.category === category);
    if (place) list = list.filter((f) => f.places?.includes(place));
    if (!query && category === 'all' && !place)
      return usualFirst(
        all,
        recent.map((f) => f.id),
        POPULAR_FOODS
      );
    return searchFoods(list, query);
  }, [all, category, place, query, recent]);
  const addOwn = () => router.push({ pathname: '/wellness/food/own', params: { name: text, date, meal } });

  return (
    <ListScreen
      title="Food and drink"
      back="/wellness/food"
      right={
        <Button
          size="s"
          kind="secondary"
          icon="plus"
          label={compact ? 'Add own' : 'Add your own'}
          onPress={addOwn}
          testID="add-own-food"
        />
      }
      header={
        <View style={{ gap: 12 }}>
          <SearchField value={text} onChange={setText} placeholder="Search food and drinks" testID="food-search" />
          <ChipRow
            label="Kind of food"
            value={category}
            onChange={setCategory}
            options={[
              { value: 'all', label: 'All' },
              ...(recent.length ? [{ value: 'recent', label: 'Recent' }] : []),
              ...(all?.some((f) => f.custom && f.category !== 'Drinks')
                ? [{ value: 'My own foods', label: 'My own foods' }]
                : []),
              ...FOOD_CATEGORIES.map((c) => ({ value: c, label: c })),
            ]}
          />
          <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
            <T v="small">{all ? plural(shown.length, 'item') : ''}</T>
            <Button
              size="s"
              kind={place ? 'primary' : 'secondary'}
              icon={place ? 'x' : undefined}
              label={place ?? 'Choose a cuisine'}
              onPress={() => (place ? setPlace(null) : setPlaces(true))}
              testID="cuisine"
            />
          </View>
        </View>
      }
      listKey={`${category}|${place}|${query}`}
      data={shown}
      keyOf={(f) => f.id}
      renderItem={(f) => {
        const { amount, kcal } = facts(f);
        return (
          <Row
            left={<ArtTile art={f.art} />}
            title={f.name}
            note={[amount, f.estimate && 'estimate', f.custom && 'your own'].filter(Boolean).join(', ')}
            value={kcal}
            onPress={() => router.push({ pathname: '/wellness/food/item/[id]', params: { id: f.id, date, meal } })}
          />
        );
      }}
      empty={
        all ? (
          <Empty
            icon="magnifying-glass"
            hue={hue.food}
            title={query ? `Nothing found for “${query}”` : 'Nothing here yet'}
            body={`The library has ${formatNumber(all.length)} foods and drinks, but it cannot have every one. You can add this one with the numbers from its label.`}>
            <Button label="Add your own" icon="plus" onPress={addOwn} />
          </Empty>
        ) : (
          <Loading what="The food library" failed={failed} retry={retry} />
        )
      }
      footer={
        <Sheet open={places} onClose={() => setPlaces(false)} title="Choose a cuisine">
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {placeNames.map((p) => (
              <Chip
                key={p}
                label={p}
                on={p === place}
                onPress={() => {
                  setPlace(p);
                  setPlaces(false);
                }}
              />
            ))}
          </View>
        </Sheet>
      }
    />
  );
}
