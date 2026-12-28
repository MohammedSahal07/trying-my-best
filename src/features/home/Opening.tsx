import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  useAnimatedProps,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Path } from 'react-native-svg';
import { PRAYER_IDS } from '@/core/salah';
import { useLayout } from '@/ui/layout';
import { arcPath } from '@/ui/Ring';
import { T } from '@/ui/T';
import { font, prayerHue } from '@/ui/theme';

const WORDS = ['Trying', 'My', 'Best'];
/** Everything is timed on one clock, in milliseconds. */
const DRAWN = 1050;
const HOLD = 1500;
const LEAVE = 360;
/** With "reduce motion" the words stand still for a moment instead. */
const STILL = 900;

const AnimatedPath = Animated.createAnimatedComponent(Path);
const soften = Easing.out(Easing.cubic);
/** How far one part is at this moment, from 0 to 1. */
const part = (now: number, start: number, length: number) => {
  'worklet';
  return soften(Math.max(0, Math.min(1, (now - start) / length)));
};

/**
 * The words "Trying My Best" under the day's five prayer colours, from Fajr to Isha.
 * It asks to leave when its time is over or when it is tapped, and fades away when `leaving` is set.
 */
export function Opening({ leaving, onLeave }: { leaving: boolean; onLeave: () => void }) {
  const still = useReducedMotion();
  const { width } = useLayout();
  const [gone, setGone] = useState(false);
  const clock = useSharedValue(still ? DRAWN : 0);
  const leave = useSharedValue(0);

  useEffect(() => {
    if (!still) clock.set(withTiming(DRAWN, { duration: DRAWN, easing: Easing.linear }));
    const timer = setTimeout(onLeave, still ? STILL : HOLD);
    return () => clearTimeout(timer);
    // The clock starts once.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!leaving) return;
    if (!still) leave.set(withTiming(1, { duration: LEAVE, easing: Easing.inOut(Easing.quad) }));
    const timer = setTimeout(() => setGone(true), still ? 0 : LEAVE + 40);
    return () => clearTimeout(timer);
  }, [leave, leaving, still]);

  // The words are gone before the two halves can be seen.
  const cover = useAnimatedStyle(() => ({ opacity: interpolate(leave.value, [0.5, 1], [1, 0], 'clamp') }));
  const words = useAnimatedStyle(() => ({
    opacity: interpolate(leave.value, [0, 0.6], [1, 0], 'clamp'),
    transform: [{ scale: interpolate(leave.value, [0, 1], [1, 1.04]) }],
  }));

  if (gone) return null;
  const size = Math.max(32, Math.min(58, width * 0.108));
  return (
    <Animated.View aria-hidden testID="opening" pointerEvents={leaving ? 'none' : 'auto'} style={[styles.cover, cover]}>
      <Pressable focusable={false} tabIndex={-1} style={styles.page} onPress={onLeave}>
        <Animated.View style={[{ alignItems: 'center', gap: size * 0.34 }, words]}>
          <Day clock={clock} width={size * 6.3} />
          <View style={{ flexDirection: 'row', gap: size * 0.26 }}>
            {WORDS.map((w, i) => (
              <Word key={w} clock={clock} start={120 + i * 150} size={size}>
                {w}
              </Word>
            ))}
          </View>
        </Animated.View>
      </Pressable>
    </Animated.View>
  );
}

function Word({ clock, start, size, children }: { clock: SharedValue<number>; start: number; size: number; children: string }) {
  const style = useAnimatedStyle(() => {
    const t = part(clock.value, start, 600);
    return { opacity: t, transform: [{ translateY: (1 - t) * size * 0.4 }] };
  });
  return (
    <Animated.View style={style}>
      <T
        style={{ fontFamily: font.light, fontSize: size, lineHeight: size * 1.24, letterSpacing: -size * 0.035 }}
        color="#000000">
        {children}
      </T>
    </Animated.View>
  );
}

/** A wide arc, like the path of the sun, in the colours used for the five prayers. */
function Day({ clock, width }: { clock: SharedValue<number>; width: number }) {
  const stroke = width * 0.016;
  const r = (width - stroke) / 2 / Math.sin((54 * Math.PI) / 180);
  const c = width / 2;
  const height = r * (1 - Math.cos((54 * Math.PI) / 180)) + stroke;
  return (
    <Svg width={width} height={height} viewBox={`0 ${c - r - stroke / 2} ${width} ${height}`}>
      {PRAYER_IDS.map((id, i) => (
        <Piece key={id} clock={clock} i={i} c={c} r={r} stroke={stroke} color={prayerHue[id].solid} />
      ))}
    </Svg>
  );
}

function Piece({
  clock,
  i,
  c,
  r,
  stroke,
  color,
}: {
  clock: SharedValue<number>;
  i: number;
  c: number;
  r: number;
  stroke: number;
  color: string;
}) {
  const from = -54 + i * 21.6 + 1.9;
  const to = from + 21.6 - 3.8;
  const length = ((to - from) * Math.PI * r) / 180;
  const props = useAnimatedProps(() => {
    const t = part(clock.value, 60 + i * 130, 460);
    return { strokeDashoffset: length * (1 - t), strokeOpacity: t > 0 ? 1 : 0 };
  });
  return (
    <AnimatedPath
      d={arcPath(c, r, from, to)}
      stroke={color}
      strokeWidth={stroke}
      strokeLinecap="round"
      strokeDasharray={[length, length + stroke * 2]}
      animatedProps={props}
      fill="none"
    />
  );
}

const styles = StyleSheet.create({
  cover: { ...StyleSheet.absoluteFill, backgroundColor: '#FFFFFF', zIndex: 10 },
  page: { flex: 1, alignItems: 'center', justifyContent: 'center', cursor: 'auto' },
});
