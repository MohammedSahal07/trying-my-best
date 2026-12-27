import { useState } from 'react';
import { View } from 'react-native';
import { relativeDay, today } from '@/core/dates';
import { NUTRIENTS } from '@/core/totals';
import type { Meal, Nutrients } from '@/core/types';
import { MEALS, rescaleLog } from '@/core/wellness';
import { removeRecord, saveFoodLog } from '@/data/actions';
import { useTable } from '@/data/store';
import { amountText, GRAMS } from '@/library/foods';
import { Button } from '@/ui/Button';
import { Chip } from '@/ui/Chip';
import { DateField } from '@/ui/DatePicker';
import { toast } from '@/ui/feedback';
import { Labelled, NumberField, readNumber } from '@/ui/Field';
import { formatNumber } from '@/ui/format';
import { Photo } from '@/ui/Photo';
import { List, Row } from '@/ui/Screen';
import { Sheet } from '@/ui/Sheet';
import { T } from '@/ui/T';
import type { FoodEntry } from './useWellness';

const mealName = (m: Meal) => MEALS.find((x) => x.id === m)!.label;

export function FoodList({ items, showDate, showMeal }: { items: FoodEntry[]; showDate?: boolean; showMeal?: boolean }) {
  const [open, setOpen] = useState<string | null>(null);
  const [shown, setShown] = useState(30);
  return (
    <View style={{ gap: 10 }}>
      <List>
        {items.slice(0, shown).map((f) => (
          <Row
            key={f.id}
            left={<Photo art={f.art} size={44} />}
            title={f.name}
            note={[
              amountText(f.quantity, f.unitLabel),
              showMeal && mealName(f.meal).toLowerCase(),
              showDate && relativeDay(f.date),
            ]
              .filter(Boolean)
              .join(', ')}
            value={f.totals.kcal != null ? `${formatNumber(f.totals.kcal, 0)} kcal` : 'No data'}
            onPress={() => setOpen(f.id)}
          />
        ))}
      </List>
      {items.length > shown ? <Button kind="secondary" label="Show more" onPress={() => setShown(shown + 60)} /> : null}
      <FoodEntrySheet key={open ?? 'none'} id={open} onClose={() => setOpen(null)} />
    </View>
  );
}

/** Every nutrient, one per line. A missing value says so. It is never shown as 0. */
export function NutrientTable({ n }: { n: Nutrients }) {
  return (
    <List>
      {NUTRIENTS.map(({ key, label, unit }) => {
        const v = n[key];
        return (
          <View key={key} style={{ flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 10 }}>
            <T>{label}</T>
            {v == null ? (
              <T v="small">No data</T>
            ) : (
              <T v="label" tabular>{`${formatNumber(v, key === 'kcal' ? 0 : key === 'salt' ? 2 : 1)} ${unit}`}</T>
            )}
          </View>
        );
      })}
    </List>
  );
}

export function MealPicker({ value, onChange }: { value: Meal; onChange: (m: Meal) => void }) {
  return (
    <Labelled label="Meal">
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }} role="radiogroup" aria-label="Meal">
        {MEALS.map((m) => (
          <Chip key={m.id} role="radio" label={m.label} on={m.id === value} onPress={() => onChange(m.id)} />
        ))}
      </View>
    </Labelled>
  );
}

function FoodEntrySheet({ id, onClose }: { id: string | null; onClose: () => void }) {
  const table = useTable('foodLog');
  const entry = id ? table[id] : undefined;
  const [quantity, setQuantity] = useState(entry ? String(entry.quantity) : '');
  const [meal, setMeal] = useState<Meal>(entry?.meal ?? 'lunch');
  const [date, setDate] = useState(entry?.date ?? today());
  const q = readNumber(quantity) ?? 0;
  const next = entry && q > 0 ? rescaleLog(entry, q) : null;
  return (
    <Sheet
      open={entry != null}
      onClose={onClose}
      title={entry?.name ?? ''}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button
            kind="danger"
            icon="trash"
            label="Delete"
            style={{ flex: 1 }}
            testID="delete-food"
            onPress={() => {
              onClose();
              toast('Entry deleted.', { label: 'Undo', run: removeRecord('foodLog', id!) });
            }}
          />
          <Button
            label="Save changes"
            style={{ flex: 1 }}
            disabled={!next}
            testID="save-food-edit"
            onPress={() => {
              const { addedAt: _, ...rest } = entry!;
              const undo = saveFoodLog({ ...rest, ...next!, meal, date }, id!);
              onClose();
              toast('Entry changed.', { label: 'Undo', run: undo });
            }}
          />
        </View>
      }>
      {entry ? (
        <>
          <NumberField
            label={entry.unitLabel === GRAMS ? 'Grams' : `How many? (1 = ${entry.unitLabel})`}
            value={quantity}
            onChange={setQuantity}
            decimal
            big
            steps={entry.unitLabel === GRAMS ? 10 : 0.5}
            unit={entry.unitLabel === GRAMS ? 'g' : undefined}
            testID="edit-quantity"
          />
          <MealPicker value={meal} onChange={setMeal} />
          <DateField label="Date" value={date} onChange={setDate} max={today()} />
          <NutrientTable n={(next ?? entry).totals} />
          {entry.estimate ? <T v="small">These numbers are an estimate for a home-cooked version.</T> : null}
        </>
      ) : null}
    </Sheet>
  );
}
