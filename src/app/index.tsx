import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Choice } from '@/features/home/Choice';
import { isLaunch, launched } from '@/features/home/launch';
import { Opening } from '@/features/home/Opening';
import { useInset, useLayout } from '@/ui/layout';
import { T } from '@/ui/T';
import { hue } from '@/ui/theme';

type Side = 'deen' | 'wellness';
const GAP = 12;
const LINE = 11;
const HANDOVER = 170;
const smooth = (duration: number) => ({ duration, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });

/** The home screen: two halves of one long shape, My Deen and My Wellness, and nothing else. */
export default function Home() {
  const router = useRouter();
  const still = useReducedMotion();
  const inset = useInset();
  const { width, height } = useLayout();
  const [opening] = useState(isLaunch);
  const [covered, setCovered] = useState(opening);
  const enter = useSharedValue(0);
  // -1 when My Deen was chosen, 1 when My Wellness was.
  const chosen = useSharedValue(0);
  const going = useRef<ReturnType<typeof setTimeout>>(undefined);

  const show = () => setCovered(false);

  useEffect(launched, []);
  useEffect(() => {
    if (!covered)
      enter.set(opening ? withDelay(150, withTiming(1, smooth(600)), ReduceMotion.System) : withTiming(1, smooth(260)));
  }, [covered, enter, opening]);
  // Both halves are complete again whenever this screen comes back.
  useFocusEffect(
    useCallback(() => {
      going.current = undefined;
      chosen.set(withTiming(0, smooth(300)));
      return () => clearTimeout(going.current);
    }, [chosen])
  );

  const open = (side: Side) => {
    if (going.current) return; // A double tap opens it once.
    const go = () => router.push(`/${side}`);
    chosen.set(withTiming(side === 'deen' ? -1 : 1, smooth(HANDOVER)));
    going.current = setTimeout(go, still ? 0 : HANDOVER);
  };

  // Side by side when the window is wider than it is high, otherwise one above the other.
  const row = width > height;
  const edge = Math.max(14, Math.min(48, Math.min(width, height) * 0.036));
  const w = row ? (Math.min(1080, width - edge * 2) - GAP) / 2 : Math.min(520, width - edge * 2);
  const h = Math.max(150, row ? Math.min(500, height - edge * 2) : Math.min(500, (height - edge * 2 - GAP) / 2));
  const big = row ? Math.min(h / 2, w - 40) : Math.min(w / 2, h - 60);
  const small = 30;
  const icon = Math.max(56, Math.min(132, Math.min(w, h) * 0.31));
  const corners = (first: boolean, less = 0): ViewStyle => {
    const [b, s] = [big - less, small - less];
    return {
      borderTopLeftRadius: first ? b : s,
      borderBottomRightRadius: first ? s : b,
      borderTopRightRadius: first === row ? s : b,
      borderBottomLeftRadius: first === row ? b : s,
    };
  };

  const look = (side: Side) => ({
    size: icon,
    hue: hue[side],
    shape: corners(side === 'deen'),
    inner: corners(side === 'deen', LINE),
    style: { flex: 1 },
    testID: `home-${side}`,
  });
  const box = row ? { flex: 1 } : { width: '100%' as const, flexGrow: 1, flexBasis: 150, maxHeight: 500 };

  return (
    <View style={styles.page}>
      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={[
          styles.middle,
          {
            paddingTop: inset('top', edge),
            paddingBottom: inset('bottom', edge),
            paddingLeft: inset('left', edge),
            paddingRight: inset('right', edge),
          },
        ]}>
        <T heading={1} style={styles.unseen}>
          Trying My Best
        </T>
        <View style={[styles.pair, row ? styles.sides : { flex: 1, maxWidth: 520 }]}>
          <Half enter={enter} chosen={chosen} side={-1} row={row} style={box}>
            <Choice
              {...look('deen')}
              label="My Deen"
              icon="star-and-crescent"
              move="tilt"
              onPress={() => open('deen')}
              onFocus={show}
            />
          </Half>
          <Half enter={enter} chosen={chosen} side={1} row={row} style={box}>
            <Choice
              {...look('wellness')}
              label="My Wellness"
              icon="heartbeat"
              move="beat"
              onPress={() => open('wellness')}
              onFocus={show}
            />
          </Half>
        </View>
      </ScrollView>
      {opening ? <Opening leaving={!covered} onLeave={show} /> : null}
    </View>
  );
}

/** Moves one half: they part from the middle when the screen opens, and the other one steps back after a choice. */
function Half({
  enter,
  chosen,
  side,
  row,
  style,
  children,
}: {
  enter: SharedValue<number>;
  chosen: SharedValue<number>;
  side: -1 | 1;
  row: boolean;
  style: ViewStyle;
  children: React.ReactNode;
}) {
  const motion = useAnimatedStyle(() => {
    const other = Math.max(0, -chosen.value * side);
    const away = (1 - enter.value) * -22 * side;
    return {
      opacity: enter.value * (1 - other),
      transform: [
        { translateX: row ? away : 0 },
        { translateY: row ? 0 : away },
        { scale: interpolate(other, [0, 1], [1, 0.96]) },
      ],
    };
  });
  return <Animated.View style={[style, motion]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFFFF' },
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  pair: { width: '100%', gap: GAP, justifyContent: 'center' },
  sides: { flexDirection: 'row', flexGrow: 1, flexBasis: 150, maxWidth: 1080, maxHeight: 500 },
  // Read out by screen readers. On screen, the opening shows the name.
  unseen: { position: 'absolute', top: 0, left: 0, width: 1, height: 1, overflow: 'hidden', color: 'transparent' },
});
