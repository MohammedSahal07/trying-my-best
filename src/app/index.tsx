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

type Side = 'deen' | 'wellness';
const HANDOVER = 170;
const smooth = (duration: number) => ({ duration, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });

/** The home screen: two large picture cards, My Deen and My Wellness, and nothing else. */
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
      enter.set(opening ? withDelay(150, withTiming(1, smooth(800)), ReduceMotion.System) : withTiming(1, smooth(420)));
  }, [covered, enter, opening]);
  // Both cards are complete again whenever this screen comes back.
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
  const edge = Math.max(14, Math.min(40, Math.min(width, height) * 0.036));
  const gap = Math.max(12, Math.min(20, edge * 0.7));
  const w = row ? (Math.min(1600, width - edge * 2) - gap) / 2 : Math.min(900, width - edge * 2);
  const h = Math.min(660, row ? Math.min(w, height - edge * 2) : (height - edge * 2 - gap) / 2);
  const title = Math.max(28, Math.min(50, Math.min(w, h) * 0.089));
  const card: ViewStyle = {
    borderRadius: Math.max(26, Math.min(36, w * 0.07)),
    paddingHorizontal: title * 0.7,
    paddingVertical: title * 0.52,
  };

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
        <View
          style={[styles.pair, { gap, maxWidth: row ? 1600 : 900, maxHeight: row ? w : 1340 }, row && { flexDirection: 'row' }]}>
          <Place enter={enter} chosen={chosen} side={-1}>
            <Choice
              side="deen"
              label="My Deen"
              size={title}
              enter={enter}
              style={card}
              onPress={() => open('deen')}
              onFocus={show}
            />
          </Place>
          <Place enter={enter} chosen={chosen} side={1}>
            <Choice
              side="wellness"
              label="My Wellness"
              size={title}
              enter={enter}
              style={card}
              onPress={() => open('wellness')}
              onFocus={show}
            />
          </Place>
        </View>
      </ScrollView>
      {opening ? <Opening leaving={!covered} onLeave={show} /> : null}
    </View>
  );
}

/** Moves one card: it rises when the screen opens, My Deen a moment earlier, and steps back when the other is chosen. */
function Place({
  enter,
  chosen,
  side,
  children,
}: {
  enter: SharedValue<number>;
  chosen: SharedValue<number>;
  side: -1 | 1;
  children: React.ReactNode;
}) {
  const motion = useAnimatedStyle(() => {
    const other = Math.max(0, -chosen.value * side);
    const here = interpolate(enter.value, side < 0 ? [0, 0.8] : [0.2, 1], [0, 1], 'clamp');
    return {
      opacity: here * (1 - other),
      transform: [{ translateY: (1 - here) * 28 }, { scale: 1 - 0.04 * other }],
    };
  });
  return <Animated.View style={[styles.place, motion]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: '#FFFFFF' },
  middle: { flexGrow: 1, alignItems: 'center', justifyContent: 'center' },
  // Fills the screen inside its margins. On a tiny window the cards keep their smallest size and the page scrolls.
  pair: { width: '100%', flexGrow: 1, minHeight: 170 },
  place: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minHeight: 150 },
  // Read out by screen readers. On screen, the opening shows the name.
  unseen: { position: 'absolute', top: 0, left: 0, width: 1, height: 1, overflow: 'hidden', color: 'transparent' },
});
