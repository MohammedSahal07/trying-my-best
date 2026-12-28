import { StyleSheet, View, type ViewStyle } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSequence,
  withSpring,
  withTiming,
  type SharedValue,
} from 'react-native-reanimated';
import { LargeIcon } from '@/ui/Icon';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import type { Hue } from '@/ui/theme';

const SPRING = { damping: 13, stiffness: 190, mass: 0.7, reduceMotion: ReduceMotion.System };
const HOVER = { duration: 220, easing: Easing.out(Easing.quad), reduceMotion: ReduceMotion.System };

/** One of the two halves of the home screen. */
export function Choice({
  label,
  icon,
  hue,
  size,
  shape,
  inner,
  move,
  style,
  onPress,
  onFocus,
  testID,
}: {
  label: string;
  icon: 'star-and-crescent' | 'heartbeat';
  hue: Hue;
  /** Size of the icon. The label follows it. */
  size: number;
  /** The rounding of the corners. */
  shape: ViewStyle;
  /** The same shape, a little smaller, for the fine line inside. */
  inner: ViewStyle;
  /** What the icon does when it is pressed: the moon tilts, the heart beats. */
  move: 'tilt' | 'beat';
  style?: ViewStyle;
  onPress: () => void;
  onFocus?: () => void;
  testID: string;
}) {
  const press = useSharedValue(0);
  const hover = useSharedValue(0);
  const picture = useIconMotion(press, hover, move);
  const line = useAnimatedStyle(() => ({ opacity: interpolate(hover.value, [0, 1], [0.16, 0.42]) }));
  return (
    <Tap
      testID={testID}
      aria-label={label}
      squeeze={0.965}
      onPress={() => {
        if (move === 'beat') press.set(withSequence(withSpring(1.5, SPRING), withSpring(0, SPRING)));
        onPress();
      }}
      onPressIn={() => press.set(withSpring(1, SPRING))}
      onPressOut={() => press.set(withSpring(0, SPRING))}
      onHoverIn={() => hover.set(withTiming(1, HOVER))}
      onHoverOut={() => hover.set(withTiming(0, HOVER))}
      onFocus={onFocus}
      style={[styles.choice, shape, { backgroundColor: hue.soft }, style]}>
      <Animated.View pointerEvents="none" style={[styles.line, inner, { borderColor: hue.solid }, line]} />
      <Animated.View style={picture}>
        <LargeIcon name={icon} size={size} color={hue.deep} />
      </Animated.View>
      <View>
        <T
          v="title"
          center
          color={hue.deep}
          style={{ fontSize: size * 0.32, lineHeight: size * 0.42, letterSpacing: -size * 0.008 }}>
          {label}
        </T>
      </View>
    </Tap>
  );
}

function useIconMotion(press: SharedValue<number>, hover: SharedValue<number>, move: 'tilt' | 'beat') {
  return useAnimatedStyle(() => {
    const lift = { translateY: -4 * hover.value };
    return move === 'tilt'
      ? { transform: [lift, { rotate: `${-14 * press.value}deg` }, { scale: 1 + 0.05 * press.value }] }
      : { transform: [lift, { rotate: '0deg' }, { scale: 1 + 0.1 * press.value }] };
  });
}

const styles = StyleSheet.create({
  choice: { alignItems: 'center', justifyContent: 'center', gap: 14 },
  line: { position: 'absolute', top: 11, left: 11, right: 11, bottom: 11, borderWidth: 1.5 },
});
