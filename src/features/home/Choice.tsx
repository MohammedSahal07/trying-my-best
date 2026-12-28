import { useState } from 'react';
import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  cubicBezier,
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { NATURAL, PICTURE, useHandover, type Side } from './handover';
import { PICTURE_RATIO, PICTURES } from './pictures';

const natural = cubicBezier(...NATURAL);
/*
 * These movements are CSS transitions. Browsers and phones run them apart from the rest of the app,
 * so they stay smooth while the dashboard is being built.
 */
const moves = (property: 'transform' | 'opacity', duration: number, wait = 0) =>
  ({
    transitionProperty: property,
    transitionDuration: duration,
    transitionDelay: wait,
    transitionTimingFunction: natural,
  }) as const;

/** One of the two large cards of the home screen: a picture with its title on top. */
export function Choice({
  side,
  label,
  size,
  state,
  enter,
  style,
  onPress,
  onFocus,
}: {
  side: Side;
  label: string;
  /** Size of the title. */
  size: number;
  /** `open`: its section covers the home screen, or is about to. `behind`: the other section does. */
  state: 'rest' | 'open' | 'behind';
  /** Goes from 0 to 1 while the card appears. The picture settles into its frame meanwhile. */
  enter: SharedValue<number>;
  style?: ViewStyle;
  onPress: () => void;
  onFocus?: () => void;
}) {
  const still = useReducedMotion();
  const swiped = useHandover((h) => h.swiped);
  const [pressed, setPressed] = useState(false);
  const [hovered, setHovered] = useState(false);
  const loaded = useSharedValue(0);
  const [start] = useState(Date.now);
  const settle = useAnimatedStyle(() => ({ transform: [{ scale: still ? 1 : 1 + 0.07 * (1 - enter.value) }] }));
  const appear = useAnimatedStyle(() => ({ opacity: loaded.value }));

  // Pressing makes the card a little smaller, as if you push it in. The chosen picture then comes closer and the other steps back.
  const touched = pressed && state === 'rest';
  const card = still ? 1 : touched ? 0.97 : state === 'open' ? 1.025 : state === 'behind' ? 0.965 : 1;
  const picture = still ? 1 : state === 'open' ? 1.12 : 1 + (touched ? 0.03 : 0) + (hovered ? 0.03 : 0);
  const calm = still || swiped;
  const duration = calm ? 0 : touched ? PICTURE.press : PICTURE.move;
  const { source, preview } = PICTURES[side];
  return (
    <Animated.View style={[styles.frame, { transform: [{ scale: card }] }, moves('transform', duration)]}>
      <Tap
        testID={`home-${side}`}
        aria-label={label}
        squeeze={1}
        onPress={onPress}
        onPressIn={() => setPressed(true)}
        onPressOut={() => setPressed(false)}
        onHoverIn={() => setHovered(true)}
        onHoverOut={() => setHovered(false)}
        onFocus={onFocus}
        style={[styles.card, style]}>
        <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
          <Animated.View style={[styles.picture, { transform: [{ scale: picture }] }, moves('transform', duration)]}>
            <Animated.View style={[styles.fill, settle]}>
              <Image source={{ uri: preview }} resizeMode="cover" fadeDuration={0} style={styles.fill} />
              <Animated.View style={[styles.fill, appear]}>
                <Image
                  testID={`picture-${side}`}
                  source={source}
                  resizeMode="cover"
                  fadeDuration={0}
                  onLoad={() =>
                    // A picture that is already on the device is simply there. Only one that had to be fetched fades in.
                    loaded.set(
                      Date.now() - start < 120
                        ? 1
                        : withTiming(1, { duration: 220, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System })
                    )
                  }
                  style={styles.fill}
                />
              </Animated.View>
            </Animated.View>
          </Animated.View>
          <Shade id={`shade-${side}`} />
        </View>
        {/* The titles leave first and come back last, so that they do not show through the words of the dashboard. */}
        <Animated.View
          style={[
            { opacity: state === 'rest' || still ? 1 : 0 },
            calm
              ? moves('opacity', 0)
              : moves('opacity', PICTURE.words * (state === 'rest' ? 1.6 : 1), state === 'rest' ? PICTURE.words : 0),
          ]}>
          <T v="title" color="#FFFFFF" style={{ fontSize: size, lineHeight: size * 1.25, letterSpacing: -size * 0.022 }}>
            {label}
          </T>
        </Animated.View>
        <Animated.View
          pointerEvents="none"
          style={[styles.dim, { opacity: state === 'behind' && !still ? 0.4 : 0 }, moves('opacity', duration)]}
        />
      </Tap>
    </Animated.View>
  );
}

/** Darkens the lower part of the picture, so the title can always be read. */
function Shade({ id }: { id: string }) {
  return (
    <View style={styles.shade}>
      <Svg width="100%" height="100%" preserveAspectRatio="none">
        <Defs>
          <LinearGradient id={id} x1="0" y1="0" x2="0" y2="1">
            <Stop offset="0" stopColor="#0D0905" stopOpacity="0" />
            <Stop offset="0.35" stopColor="#0D0905" stopOpacity="0.16" />
            <Stop offset="0.7" stopColor="#0D0905" stopOpacity="0.54" />
            <Stop offset="1" stopColor="#0D0905" stopOpacity="0.74" />
          </LinearGradient>
        </Defs>
        <Rect width="100%" height="100%" fill={`url(#${id})`} />
      </Svg>
    </View>
  );
}

const styles = StyleSheet.create({
  frame: { flex: 1 },
  // `isolation` keeps the round corners in Safari while the picture moves.
  card: { flex: 1, justifyContent: 'flex-end', overflow: 'hidden', isolation: 'isolate', backgroundColor: '#8A6F52' },
  // As high as the card and held at the right, where the subject is. A very wide card crops the top and bottom instead.
  picture: { position: 'absolute', top: 0, right: 0, height: '100%', minWidth: '100%', aspectRatio: PICTURE_RATIO },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  // Lets the other card step back into the shadow, instead of fading to white.
  dim: { ...StyleSheet.absoluteFill, backgroundColor: '#0D0905' },
  // One pixel over the edges, so that rounding never leaves a light line there.
  shade: { position: 'absolute', left: -1, right: -1, bottom: -1, height: '58%' },
});
