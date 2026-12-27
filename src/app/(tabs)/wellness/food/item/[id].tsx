import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { View } from 'react-native';
import { isValidDate, today } from '@/core/dates';
import { scaleNutrients } from '@/core/totals';
import type { Meal } from '@/core/types';
import { mealForHour, MEALS } from '@/core/wellness';
import { removeRecord, saveFoodLog } from '@/data/actions';
import { MealPicker, NutrientTable } from '@/features/wellness/FoodRow';
import { Macros } from '@/features/wellness/Macros';
import { GRAMS, useFoods, type Food } from '@/library/foods';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { DateField } from '@/ui/DatePicker';
import { toast } from '@/ui/feedback';
import { Labelled, NumberField, readNumber } from '@/ui/Field';
import { formatNumber } from '@/ui/format';
import { Loading } from '@/ui/Loading';
import { Photo } from '@/ui/Photo';
import { Note, Screen, Section, useGoBack } from '@/ui/Screen';
import { T } from '@/ui/T';

export default function FoodPage() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { all, failed, retry } = useFoods();
  const food = useMemo(() => all?.find((f) => f.id === id), [all, id]);
  if (!food) {
    return (
      <Screen title="Food" back="/wellness/food/library">
        {all ? (
          <T>This food is not in the library any more.</T>
        ) : (
          <Loading what="The food library" failed={failed} retry={retry} />
        )}
      </Screen>
    );
  }
  return <Inner key={id} food={food} />;
}

function Inner({ food }: { food: Food }) {
  const params = useLocalSearchParams<{ date?: string; meal?: string }>();
  const router = useRouter();
  const goBack = useGoBack('/wellness/food/library');
  const [unitKey, setUnitKey] = useState(food.units[0].key);
  const unit = food.units.find((u) => u.key === unitKey) ?? food.units[0];
  const grams = unit.key === GRAMS;
  const [quantity, setQuantity] = useState(food.units[0].key === GRAMS ? '100' : '1');
  const [meal, setMeal] = useState<Meal>(
    MEALS.find((m) => m.id === params.meal)?.id ?? (food.category === 'Drinks' ? 'drink' : mealForHour(new Date().getHours()))
  );
  const [date, setDate] = useState(params.date && isValidDate(params.date) ? params.date : today());
  const q = readNumber(quantity) ?? 0;
  const totals = scaleNutrients(unit.one, q);
  const tooMuch = q > (grams ? 5000 : 100);

  const save = () => {
    const undo = saveFoodLog({
      date,
      meal,
      foodId: food.id,
      name: food.name,
      art: food.art,
      quantity: q,
      unitLabel: unit.label,
      grams: unit.grams == null ? null : Math.round(unit.grams * q * 10) / 10,
      totals,
      estimate: food.estimate,
    });
    router.dismissTo('/wellness/food');
    toast(`${food.name} saved.`, { label: 'Undo', run: undo });
  };

  return (
    <Screen
      title={food.name}
      subtitle={[food.category, ...(food.places ?? [])].join(', ')}
      back="/wellness/food/library"
      footer={<Button label="Save" icon="check" onPress={save} disabled={q <= 0 || tooMuch} testID="save-food" />}>
      <View style={{ alignItems: 'center', gap: 18 }}>
        <View style={{ alignItems: 'center', gap: 8 }}>
          <Photo art={food.art} size={200} />
          {food.near ? <T v="small">The photo shows a similar food.</T> : null}
        </View>
        <T v="figure">{totals.kcal == null ? 'No calorie data' : `${formatNumber(totals.kcal, 0)} kcal`}</T>
      </View>
      <Macros n={totals} />
      <Labelled label="Serving size">
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} role="radiogroup" aria-label="Serving size">
          {food.units.map((u) => (
            <Chip
              key={u.key}
              role="radio"
              on={u.key === unit.key}
              label={u.key === GRAMS ? 'Grams' : u.grams ? `${u.label} (${formatNumber(u.grams, 0)} g)` : u.label}
              onPress={() => {
                setUnitKey(u.key);
                if ((u.key === GRAMS) !== grams) setQuantity(u.key === GRAMS ? '100' : '1');
              }}
            />
          ))}
        </View>
      </Labelled>
      <NumberField
        label={grams ? 'How many grams?' : 'How many?'}
        value={quantity}
        onChange={setQuantity}
        decimal
        big
        steps={grams ? 10 : 0.5}
        unit={grams ? 'g' : undefined}
        error={tooMuch ? 'That is more than this page can save in one entry.' : null}
        testID="quantity"
      />
      <MealPicker value={meal} onChange={setMeal} />
      <DateField label="Date" value={date} onChange={setDate} max={today()} />
      <Section title="Nutrition for this amount" gap={2}>
        <NutrientTable n={totals} />
      </Section>
      {food.made ? (
        <Note>
          <T v="small">
            Estimate for a home-cooked version, worked out from: {food.made.join(', ').toLowerCase()}. Recipes differ, so your
            dish can have more or less.
          </T>
        </Note>
      ) : food.custom ? (
        <View style={{ gap: 12 }}>
          <T v="small">You entered these numbers.</T>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Button
              kind="secondary"
              icon="pencil-simple"
              label="Edit"
              style={{ flex: 1 }}
              onPress={() => router.push({ pathname: '/wellness/food/own', params: { id: food.id } })}
            />
            <Button
              kind="danger"
              icon="trash"
              label="Delete"
              style={{ flex: 1 }}
              onPress={() => {
                const undo = removeRecord('customFood', food.id);
                goBack();
                toast('Food deleted. Past entries keep it.', { label: 'Undo', run: undo });
              }}
            />
          </View>
        </View>
      ) : (
        <T v="small">Average values from the USDA food database. “No data” means the database has no value.</T>
      )}
    </Screen>
  );
}
