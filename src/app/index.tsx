import { useFocusEffect, useRouter } from 'expo-router';
import { useCallback, useEffect, useRef, useState } from 'react';
import { ScrollView, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { Choice } from '@/features/home/Choice';
import { GUARD, useHandover, type Side } from '@/features/home/handover';
import { isLaunch, launched } from '@/features/home/launch';
import { Opening } from '@/features/home/Opening';
import { useInset, useLayout } from '@/ui/layout';
import { T } from '@/ui/T';

const smooth = (duration: number) => ({ duration, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });

/** The home screen: two large picture cards, My Deen and My Wellness, and nothing else. */
export default function Home() {
  const router = useRouter();
  const inset = useInset();
  const { width, height } = useLayout();
  const [opening] = useState(isLaunch);
  const [covered, setCovered] = useState(opening);
  // Set when this screen comes back from a section. The photo of that section is then still large and settles into its card.
  const section = useHandover((h) => h.section);
  const [away, setAway] = useState(section !== null);
  const enter = useSharedValue(away ? 1 : 0);
  const busy = useRef(away);
  const [usable, setUsable] = useState(!away);

  const show = () => setCovered(false);

  useEffect(launched, []);
  useEffect(() => {
    if (!covered)
      enter.set(opening ? withDelay(150, withTiming(1, smooth(800)), ReduceMotion.System) : withTiming(1, smooth(420)));
  }, [covered, enter, opening]);
  useFocusEffect(
    useCallback(() => {
      // Waits until the photo is drawn behind the dashboard, so that it moves instead of jumping.
      const cancel = afterDrawing(() => setAway(false));
      const timer = setTimeout(
        () => {
          busy.current = false;
          setUsable(true);
        },
        useHandover.getState().section ? GUARD.home : 0
      );
      useHandover.setState({ ready: false });
      return () => {
        cancel();
        clearTimeout(timer);
        busy.current = true;
        setAway(true);
        setUsable(false);
      };
    }, [])
  );

  const open = (side: Side) => {
    if (busy.current) return; // A second tap changes nothing.
    busy.current = true;
    useHandover.setState({ section: side, swiped: false });
    setAway(true);
    // The photo starts to move first and keeps moving while the dashboard is being built.
    afterDrawing(() => router.push(`/${side}`));
  };
  const stateOf = (side: Side) => (!away ? 'rest' : side === section ? 'open' : 'behind');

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
          style={[
            styles.pair,
            { pointerEvents: usable ? 'auto' : 'none' },
            { gap, maxWidth: row ? 1600 : 900, maxHeight: row ? w : 1340 },
            row && { flexDirection: 'row' },
          ]}>
          <Place enter={enter} first>
            <Choice
              side="deen"
              state={stateOf('deen')}
              label="My Deen"
              size={title}
              enter={enter}
              style={card}
              onPress={() => open('deen')}
              onFocus={show}
            />
          </Place>
          <Place enter={enter}>
            <Choice
              side="wellness"
              state={stateOf('wellness')}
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

/** Runs something once the current state is visible on the screen. Returns a function that cancels it. */
function afterDrawing(run: () => void) {
  let frame = requestAnimationFrame(() => {
    frame = requestAnimationFrame(run);
  });
  return () => cancelAnimationFrame(frame);
}

/** A card rises when the app opens, My Deen a moment earlier than My Wellness. */
function Place({ enter, first, children }: { enter: SharedValue<number>; first?: boolean; children: React.ReactNode }) {
  const motion = useAnimatedStyle(() => {
    const here = interpolate(enter.value, first ? [0, 0.8] : [0.2, 1], [0, 1], 'clamp');
    return { opacity: here, transform: [{ translateY: (1 - here) * 28 }] };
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
