import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedStyle, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import type { Bucket } from '@/core/dates';
import { formatNumber } from './format';
import { T } from './T';
import { color, type Hue } from './theme';

const GROW = { duration: 520, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System };

/** A round number at or above the largest value, so the axis reads 0 / 20 / 40 and not 0 / 17 / 34. */
export function niceMax(max: number): number {
  if (max <= 0) return 4;
  const power = 10 ** Math.floor(Math.log10(max));
  for (const m of [1, 2, 4, 5, 6, 8, 10]) if (m * power >= max) return Math.max(m * power, 2);
  return max;
}

function Column({ height, hue, dim, order }: { height: number; hue: string; dim: boolean; order: number }) {
  const h = useSharedValue(0);
  useEffect(() => {
    h.value = withDelay(Math.min(order * 14, 300), withTiming(height, GROW));
  }, [height, order, h]);
  const style = useAnimatedStyle(() => ({ height: h.value }));
  return <Animated.View style={[styles.bar, { backgroundColor: hue, opacity: dim ? 0.35 : 1 }, style]} />;
}

/** Columns over time. A column with no entry shows a small dot on the line, so it never looks like zero. */
export function BarChart({
  buckets,
  values,
  hue,
  unit,
  height = 168,
  name,
}: {
  buckets: Bucket[];
  values: (number | null)[];
  hue: Hue;
  unit: string;
  height?: number;
  name: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const [width, setWidth] = useState(0);
  const max = niceMax(Math.max(0, ...values.map((v) => v ?? 0)));
  const ticks = [max, max / 2, 0];
  const plotWidth = Math.max(0, width - 38);
  const each = buckets.length ? plotWidth / buckets.length : 0;
  const every = Math.max(1, Math.ceil(30 / Math.max(each, 1)));
  const at = picked != null && picked < buckets.length ? picked : null;

  return (
    <View style={{ gap: 6 }} onLayout={(e) => setWidth(e.nativeEvent.layout.width)} role="group" aria-label={name}>
      <View style={styles.readout} aria-live="polite">
        {at != null ? (
          <T v="small" color={color.body}>
            <T v="label">{values[at] == null ? 'Not recorded' : `${formatNumber(values[at]!)} ${unit}`}</T>
            {`  ${buckets[at].long}`}
          </T>
        ) : (
          <T v="small">Tap a column to see its value ({unit})</T>
        )}
      </View>
      <View style={{ height: height + 26, flexDirection: 'row' }}>
        <View style={{ flex: 1 }}>
          {ticks.map((t, i) => (
            <View
              key={t}
              style={[styles.grid, { top: (i / 2) * height, right: 38 }, t === 0 && { backgroundColor: '#C4C4CC' }]}
            />
          ))}
          {ticks.map((t, i) => (
            <T key={t} v="tiny" tabular style={[styles.tick, { top: (i / 2) * height - 8 }]}>
              {formatNumber(t)}
            </T>
          ))}
          <View style={{ flexDirection: 'row', height: height + 26, width: plotWidth }}>
            {buckets.map((b, i) => {
              const v = values[i];
              return (
                <Pressable
                  key={b.key}
                  onPress={() => setPicked(i === picked ? null : i)}
                  onHoverIn={() => setPicked(i)}
                  onFocus={() => setPicked(i)}
                  role="button"
                  aria-label={`${b.long}: ${v == null ? 'Not recorded' : `${formatNumber(v)} ${unit}`}`}
                  style={{ width: each, height: height + 26 }}>
                  <View
                    style={{ height, justifyContent: 'flex-end', alignItems: 'center', paddingHorizontal: each > 14 ? 3 : 1 }}>
                    {v == null ? (
                      <View style={styles.none} />
                    ) : (
                      <Column
                        height={v === 0 ? 2 : Math.max(3, (v / max) * height)}
                        hue={hue.solid}
                        dim={at != null && at !== i}
                        order={i}
                      />
                    )}
                  </View>
                  {i % every === 0 ? (
                    <T v="tiny" center numberOfLines={1} style={[styles.xLabel, { left: each / 2 - 22 }]}>
                      {b.label}
                    </T>
                  ) : null}
                </Pressable>
              );
            })}
          </View>
        </View>
      </View>
    </View>
  );
}

function Part({ flex, bg }: { flex: number; bg: string }) {
  const f = useSharedValue(0.0001);
  useEffect(() => {
    f.value = withTiming(Math.max(flex, 0.0001), GROW);
  }, [flex, f]);
  const style = useAnimatedStyle(() => ({ flexGrow: f.value }));
  return <Animated.View style={[{ flexBasis: 0, backgroundColor: bg, height: '100%', borderRadius: 3 }, style]} />;
}

/** One bar split into parts. Use with a legend. */
export function SplitBar({
  parts,
  height = 10,
  label,
}: {
  parts: { key: string; value: number; color: string }[];
  height?: number;
  label: string;
}) {
  return (
    <View role="img" aria-label={label} style={{ flexDirection: 'row', height, gap: 2 }}>
      {parts
        .filter((p) => p.value > 0)
        .map((p) => (
          <Part key={p.key} flex={p.value} bg={p.color} />
        ))}
    </View>
  );
}

export function Legend({ items }: { items: { label: string; color: string; value?: string }[] }) {
  return (
    <View style={styles.legend}>
      {items.map((i) => (
        <View key={i.label} style={styles.legendItem}>
          <View style={[styles.dot, { backgroundColor: i.color }]} />
          <T v="small" color={color.body}>
            {i.label}
            {i.value != null ? <T v="label" style={{ fontSize: 13 }}>{`  ${i.value}`}</T> : null}
          </T>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  readout: { minHeight: 22, justifyContent: 'center' },
  grid: { position: 'absolute', left: 0, height: 1, backgroundColor: color.line },
  tick: { position: 'absolute', right: 0, width: 32, textAlign: 'right' },
  bar: { width: '100%', maxWidth: 24, borderTopLeftRadius: 4, borderTopRightRadius: 4 },
  none: { width: 3, height: 3, borderRadius: 2, backgroundColor: '#C4C4CC', marginBottom: 4 },
  xLabel: { position: 'absolute', bottom: 0, width: 44, maxWidth: 44 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', columnGap: 18, rowGap: 6 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 7 },
  dot: { width: 10, height: 10, borderRadius: 5 },
});
