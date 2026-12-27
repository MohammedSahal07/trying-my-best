import { useRouter } from 'expo-router';
import { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { today } from '@/core/dates';
import { totalNutrients } from '@/core/totals';
import type { Meal } from '@/core/types';
import { mealForHour, MEALS } from '@/core/wellness';
import { DayStrip } from '@/ui/DayStrip';
import { FoodList } from '@/features/wellness/FoodRow';
import { Macros } from '@/features/wellness/Macros';
import { useFoodLog } from '@/features/wellness/useWellness';
import { Button } from '@/ui/Button';
import { formatNumber, plural } from '@/ui/format';
import { Empty, Screen, Section } from '@/ui/Screen';
import { T } from '@/ui/T';
import { hue } from '@/ui/theme';

export default function Food() {
  const router = useRouter();
  const [date, setDate] = useState(today());
  const log = useFoodLog();
  const recorded = useMemo(() => new Set(log.map((f) => f.date)), [log]);
  const entries = useMemo(() => log.filter((f) => f.date === date).reverse(), [log, date]);
  const totals = totalNutrients(entries.map((e) => e.totals));
  const missing = totals.kcal.entries - totals.kcal.known;
  const add = (meal: Meal) => router.push({ pathname: '/wellness/food/library', params: { date, meal } });

  return (
    <Screen
      title="Food"
      back="/wellness"
      right={
        <Button
          kind="secondary"
          size="s"
          label="Progress"
          icon="calendar-dots"
          onPress={() => router.push('/wellness/details/calories')}
        />
      }>
      <DayStrip
        date={date}
        onChange={setDate}
        mark={(d) => <View style={[styles.mark, { backgroundColor: recorded.has(d) ? hue.food.solid : 'transparent' }]} />}
      />
      <Button label="Add food or drink" icon="plus" onPress={() => add(mealForHour(new Date().getHours()))} testID="add-food" />
      {entries.length ? (
        <>
          <View style={{ gap: 12 }}>
            <View>
              <T v="figure">{totals.kcal.total != null ? `${formatNumber(totals.kcal.total, 0)} kcal` : 'No calorie data'}</T>
              <T v="small">
                From {plural(entries.length, 'entry', 'entries')}
                {missing ? `. ${missing} without calorie data` : ''}
              </T>
            </View>
            <Macros n={{ protein: totals.protein.total, carbs: totals.carbs.total, fat: totals.fat.total }} />
          </View>
          {MEALS.map((m) => {
            const list = entries.filter((e) => e.meal === m.id);
            if (!list.length) return null;
            const kcal = totalNutrients(list.map((e) => e.totals)).kcal.total;
            return (
              <Section
                key={m.id}
                title={m.label}
                gap={2}
                action={
                  <>
                    {kcal != null ? <T v="small">{formatNumber(kcal, 0)} kcal</T> : null}
                    <Button kind="quiet" size="s" icon="plus" label="Add" onPress={() => add(m.id)} />
                  </>
                }>
                <FoodList items={list} />
              </Section>
            );
          })}
        </>
      ) : (
        <Empty
          icon="bowl-food"
          hue={hue.food}
          title="Nothing recorded for this day"
          body="Add what you ate or drank. A day without entries stays “Not recorded”. It is never counted as zero calories."
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({ mark: { width: 7, height: 7, borderRadius: 4 } });
