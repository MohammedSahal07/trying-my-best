import { Image, StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  ReduceMotion,
  useAnimatedStyle,
  useReducedMotion,
  useSharedValue,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import Svg, { Defs, LinearGradient, Rect, Stop } from 'react-native-svg';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { PICTURE_RATIO, PICTURES } from './pictures';

const SPRING = { damping: 16, stiffness: 160, mass: 0.7, reduceMotion: ReduceMotion.System };
const slow = (duration: number) => ({ duration, easing: Easing.out(Easing.cubic), reduceMotion: ReduceMotion.System });

/** One of the two large cards of the home screen: a picture with its title on top. */
export function Choice({
  side,
  label,
  size,
  enter,
  style,
  onPress,
  onFocus,
}: {
  side: keyof typeof PICTURES;
  label: string;
  /** Size of the title. */
  size: number;
  /** Goes from 0 to 1 while the card appears. The picture settles into its frame meanwhile. */
  enter: SharedValue<number>;
  style?: ViewStyle;
  onPress: () => void;
  onFocus?: () => void;
}) {
  const still = useReducedMotion();
  const press = useSharedValue(0);
  const hover = useSharedValue(0);
  const loaded = useSharedValue(0);
  // Pressing makes the card smaller and brings the picture closer, as if you lean in.
  const zoom = useAnimatedStyle(() => ({
    transform: [{ scale: still ? 1 : 1 + 0.07 * (1 - enter.value) + 0.03 * hover.value + 0.05 * press.value }],
  }));
  const appear = useAnimatedStyle(() => ({ opacity: loaded.value }));
  const { source, preview } = PICTURES[side];
  return (
    <Tap
      testID={`home-${side}`}
      aria-label={label}
      squeeze={0.97}
      onPress={onPress}
      onPressIn={() => press.set(withSpring(1, SPRING))}
      onPressOut={() => press.set(withSpring(0, SPRING))}
      onHoverIn={() => hover.set(withTiming(1, slow(500)))}
      onHoverOut={() => hover.set(withTiming(0, slow(500)))}
      onFocus={onFocus}
      style={[styles.card, style]}>
      <View aria-hidden pointerEvents="none" style={StyleSheet.absoluteFill}>
        <Animated.View style={[styles.picture, zoom]}>
          <Image source={{ uri: preview }} resizeMode="cover" fadeDuration={0} style={styles.fill} />
          <Animated.View style={[styles.fill, appear]}>
            <Image
              testID={`picture-${side}`}
              source={source}
              resizeMode="cover"
              fadeDuration={0}
              onLoad={() => loaded.set(withTiming(1, slow(220)))}
              style={styles.fill}
            />
          </Animated.View>
        </Animated.View>
        <Shade id={`shade-${side}`} />
      </View>
      <T v="title" color="#FFFFFF" style={{ fontSize: size, lineHeight: size * 1.25, letterSpacing: -size * 0.022 }}>
        {label}
      </T>
    </Tap>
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
  // `isolation` keeps the round corners in Safari while the picture moves.
  card: { flex: 1, justifyContent: 'flex-end', overflow: 'hidden', isolation: 'isolate', backgroundColor: '#8A6F52' },
  // As high as the card and held at the right, where the subject is. A very wide card crops the top and bottom instead.
  picture: { position: 'absolute', top: 0, right: 0, height: '100%', minWidth: '100%', aspectRatio: PICTURE_RATIO },
  fill: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  // One pixel over the edges, so that rounding never leaves a light line there.
  shade: { position: 'absolute', left: -1, right: -1, bottom: -1, height: '58%' },
});
