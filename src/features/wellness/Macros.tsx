import { View } from 'react-native';
import type { Nutrients } from '@/core/types';
import { Legend, SplitBar } from '@/ui/charts';
import { formatNumber } from '@/ui/format';
import { macroColor } from '@/ui/theme';

const grams = (v: number | null) => (v == null ? 'no data' : `${formatNumber(v, 0)} g`);

/** Protein, carbohydrate and fat side by side, always with the numbers written out. */
export function Macros({ n }: { n: Pick<Nutrients, 'protein' | 'carbs' | 'fat'> }) {
  return (
    <View style={{ gap: 10 }}>
      <SplitBar
        label={`Protein ${grams(n.protein)}, carbohydrate ${grams(n.carbs)}, fat ${grams(n.fat)}`}
        height={12}
        parts={[
          { key: 'protein', value: n.protein ?? 0, color: macroColor.protein },
          { key: 'carbs', value: n.carbs ?? 0, color: macroColor.carbs },
          { key: 'fat', value: n.fat ?? 0, color: macroColor.fat },
        ]}
      />
      <Legend
        items={[
          { label: 'Protein', color: macroColor.protein, value: grams(n.protein) },
          { label: 'Carbohydrate', color: macroColor.carbs, value: grams(n.carbs) },
          { label: 'Fat', color: macroColor.fat, value: grams(n.fat) },
        ]}
      />
    </View>
  );
}
