import type { ReactNode } from 'react';
import { Pressable, type PressableProps, type StyleProp, type ViewStyle } from 'react-native';
import Animated, {
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withSpring,
} from 'react-native-reanimated';

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);
const SPRING = { damping: 22, stiffness: 420, mass: 0.6, reduceMotion: ReduceMotion.System };

type Props = Omit<PressableProps, 'style' | 'children'> & {
  style?: StyleProp<ViewStyle>;
  /** How far the element shrinks while pressed. */
  squeeze?: number;
  children?: ReactNode;
};

/** Every tappable thing uses this, so they all respond in the same way. */
export function Tap({ style, squeeze = 0.97, onPressIn, onPressOut, disabled, ...rest }: Props) {
  const scale = useSharedValue(1);
  const animated = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));
  return (
    <AnimatedPressable
      role="button"
      disabled={disabled}
      aria-disabled={disabled ?? undefined}
      {...rest}
      onPressIn={(e) => {
        scale.value = withSpring(squeeze, SPRING);
        onPressIn?.(e);
      }}
      onPressOut={(e) => {
        scale.value = withSpring(1, SPRING);
        onPressOut?.(e);
      }}
      style={[style, animated, disabled ? { opacity: 0.4 } : null]}
    />
  );
}
