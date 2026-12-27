import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { Easing, ReduceMotion, useAnimatedProps, useSharedValue, withDelay, withTiming } from 'react-native-reanimated';
import Svg, { Circle, Path } from 'react-native-svg';
import { PRAYER_IDS } from '@/core/salah';
import { prayerHue, type Hue } from './theme';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);
const AnimatedPath = Animated.createAnimatedComponent(Path);
const TIMING = { duration: 900, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System };

/** Progress circle. `value` runs from 0 to 1. */
export function Ring({
  value,
  size,
  stroke = 9,
  hue,
  delay = 0,
  children,
}: {
  value: number;
  size: number;
  stroke?: number;
  hue: Hue;
  delay?: number;
  children?: ReactNode;
}) {
  const r = (size - stroke) / 2;
  const length = 2 * Math.PI * r;
  const t = useSharedValue(0);
  const target = Math.max(0, Math.min(1, value || 0));
  useEffect(() => {
    t.value = withDelay(delay, withTiming(target, TIMING));
  }, [target, delay, t]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - t.value) }));

  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} aria-hidden>
        <Circle cx={size / 2} cy={size / 2} r={r} stroke={hue.soft} strokeWidth={stroke} fill="none" />
        {target > 0 ? (
          <AnimatedCircle
            cx={size / 2}
            cy={size / 2}
            r={r}
            stroke={hue.solid}
            strokeWidth={stroke}
            strokeLinecap="round"
            strokeDasharray={[length, length]}
            animatedProps={props}
            fill="none"
            transform={`rotate(-90 ${size / 2} ${size / 2})`}
          />
        ) : null}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.middle]}>{children}</View>
    </View>
  );
}

const point = (c: number, r: number, deg: number) => {
  const a = ((deg - 90) * Math.PI) / 180;
  return [c + r * Math.cos(a), c + r * Math.sin(a)];
};
function arcPath(c: number, r: number, from: number, to: number) {
  const [x1, y1] = point(c, r, from);
  const [x2, y2] = point(c, r, to);
  return `M${x1.toFixed(2)} ${y1.toFixed(2)}A${r} ${r} 0 ${to - from > 180 ? 1 : 0} 1 ${x2.toFixed(2)} ${y2.toFixed(2)}`;
}
/** Where prayer number `i` sits on the circle, starting with Fajr at the top. */
const slot = (i: number, gap: number) => [i * 72 + gap / 2, (i + 1) * 72 - gap / 2] as const;

function SkyArc({
  c,
  r,
  stroke,
  i,
  value,
  gap,
}: {
  c: number;
  r: number;
  stroke: number;
  i: number;
  value: number;
  gap: number;
}) {
  const [from, to] = slot(i, gap);
  const d = arcPath(c, r, from, to);
  const length = ((to - from) * Math.PI * r) / 180;
  const h = prayerHue[PRAYER_IDS[i]];
  const t = useSharedValue(0);
  useEffect(() => {
    t.value = withDelay(i * 90, withTiming(value, TIMING));
  }, [value, i, t]);
  const props = useAnimatedProps(() => ({ strokeDashoffset: length * (1 - t.value) }));
  return (
    <>
      <Path d={d} stroke={h.soft} strokeWidth={stroke} strokeLinecap="round" fill="none" />
      {value > 0 ? (
        <AnimatedPath
          d={d}
          stroke={h.solid}
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={[length, length + stroke * 2]}
          animatedProps={props}
          fill="none"
        />
      ) : null}
    </>
  );
}

/**
 * The five daily prayers as one circle: five arcs coloured like the sky at each prayer time.
 * Each arc fills by its own share, from 0 to 1.
 */
export function SkyRing({
  values,
  size,
  stroke,
  children,
}: {
  values: number[];
  size: number;
  stroke: number;
  children?: ReactNode;
}) {
  const c = size / 2;
  const r = (size - stroke) / 2;
  const gap = ((stroke + 7) / (Math.PI * r)) * 180;
  return (
    <View style={{ width: size, height: size }}>
      <Svg width={size} height={size} aria-hidden>
        {values.map((v, i) => (
          <SkyArc key={PRAYER_IDS[i]} c={c} r={r} stroke={stroke} i={i} value={Math.max(0, Math.min(1, v || 0))} gap={gap} />
        ))}
      </Svg>
      <View style={[StyleSheet.absoluteFill, styles.middle]}>{children}</View>
    </View>
  );
}

const styles = StyleSheet.create({
  middle: { alignItems: 'center', justifyContent: 'center' },
});

export { arcPath, slot };
