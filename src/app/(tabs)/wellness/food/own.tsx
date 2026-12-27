import { useLocalSearchParams, useRouter } from 'expo-router';
import { useState } from 'react';
import { View } from 'react-native';
import { EMPTY_NUTRIENTS, NUTRIENTS } from '@/core/totals';
import type { Nutrients } from '@/core/types';
import { saveCustomFood } from '@/data/actions';
import { getTable } from '@/data/store';
import { Button } from '@/ui/Button';
import { toast } from '@/ui/feedback';
import { NumberField, readNumber, TextField } from '@/ui/Field';
import { Note, Screen, Section, useGoBack } from '@/ui/Screen';
import { Segmented } from '@/ui/Segmented';
import { T } from '@/ui/T';

const text = (v: number | null | undefined) => (v == null ? '' : String(v));

export default function OwnFood() {
  const params = useLocalSearchParams<{ id?: string; name?: string; date?: string; meal?: string }>();
  const router = useRouter();
  const goBack = useGoBack('/wellness/food/library');
  const existing = params.id ? getTable('customFood')[params.id] : undefined;
  const [name, setName] = useState(existing?.name ?? params.name ?? '');
  const [drink, setDrink] = useState(existing?.drink ?? params.meal === 'drink');
  const [serving, setServing] = useState(existing?.servingLabel ?? '');
  const [grams, setGrams] = useState(text(existing?.servingGrams));
  const [values, setValues] = useState(
    () =>
      Object.fromEntries(NUTRIENTS.map(({ key }) => [key, text(existing?.perServing[key])])) as Record<keyof Nutrients, string>
  );
  const g = readNumber(grams);
  const read = (k: keyof Nutrients) => readNumber(values[k]);
  const sum = (read('protein') ?? 0) + (read('carbs') ?? 0) + (read('fat') ?? 0);
  const tooHeavy = g != null && g > 0 && sum > g * 1.02;

  const save = () => {
    const perServing = { ...EMPTY_NUTRIENTS };
    for (const { key } of NUTRIENTS) perServing[key] = read(key);
    const id = saveCustomFood(
      {
        name: name.trim(),
        drink,
        servingLabel: serving.trim() || (g ? `${g} g` : '1 serving'),
        servingGrams: g || null,
        perServing,
      },
      params.id
    );
    toast(existing ? 'Food changed. Past entries keep the old numbers.' : `${name.trim()} added to your foods.`);
    if (existing) goBack();
    else router.replace({ pathname: '/wellness/food/item/[id]', params: { id, date: params.date, meal: params.meal } });
  };

  return (
    <Screen
      title={existing ? 'Edit your food' : 'Add your own food'}
      back="/wellness/food/library"
      footer={
        <Button
          label={existing ? 'Save changes' : 'Save food'}
          disabled={!name.trim() || tooHeavy}
          onPress={save}
          testID="save-own-food"
        />
      }>
      <TextField
        label="Name"
        value={name}
        onChangeText={setName}
        maxLength={80}
        placeholder="For example: Mum’s lentil soup"
        testID="own-name"
      />
      <Segmented
        label="Food or drink"
        options={[
          { value: 'food', label: 'Food' },
          { value: 'drink', label: 'Drink' },
        ]}
        value={drink ? 'drink' : 'food'}
        onChange={(v) => setDrink(v === 'drink')}
      />
      <TextField
        label="Serving size"
        value={serving}
        onChangeText={setServing}
        maxLength={40}
        placeholder="For example: 1 bowl"
        hint="How you usually measure it."
        testID="own-serving"
      />
      <NumberField
        label="Weight of one serving (optional)"
        value={grams}
        onChange={setGrams}
        decimal
        unit={drink ? 'g or ml' : 'g'}
        placeholder="–"
        testID="own-grams"
      />
      <Section title="Nutrition in one serving">
        <Note>
          Fill in what you know, for example from the label. Leave a box empty if you do not know it, and the app will say “No
          data”.
        </Note>
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', margin: -6 }}>
          {NUTRIENTS.map(({ key, label, unit }) => (
            <View key={key} style={{ width: '50%', padding: 6 }}>
              <NumberField
                label={label}
                unit={unit}
                decimal
                placeholder="–"
                value={values[key]}
                onChange={(t) => setValues({ ...values, [key]: t })}
                testID={`own-${key}`}
              />
            </View>
          ))}
        </View>
        {tooHeavy ? (
          <T v="small" role="alert" color="#B3261E">
            Protein, carbohydrate and fat add up to more than the weight of the serving. Please check the numbers.
          </T>
        ) : null}
      </Section>
    </Screen>
  );
}
