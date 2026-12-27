import { StyleSheet, type StyleProp, type ViewStyle } from 'react-native';
import Animated, { ReduceMotion, ZoomIn } from 'react-native-reanimated';
import { tick } from './haptics';
import { Icon, type IconName } from './Icon';
import { useLayout } from './layout';
import { T } from './T';
import { Tap } from './Tap';
import { color, radius } from './theme';

/** A choice that can be on or off. Turns black, with a tick, when chosen. */
export function Chip({
  label,
  on,
  onPress,
  icon,
  role = 'button',
  style,
  testID,
}: {
  label: string;
  on: boolean;
  onPress: () => void;
  icon?: IconName;
  role?: 'radio' | 'checkbox' | 'button';
  style?: StyleProp<ViewStyle>;
  testID?: string;
}) {
  const { small } = useLayout();
  return (
    <Tap
      role={role}
      aria-label={label}
      testID={testID}
      {...(role === 'button' ? { 'aria-pressed': on } : { 'aria-checked': on })}
      onPress={() => {
        tick();
        onPress();
      }}
      style={[styles.chip, on && styles.on, style, small && styles.small]}>
      {on ? (
        <Animated.View entering={ZoomIn.duration(180).reduceMotion(ReduceMotion.System)}>
          <Icon name="check" size={small ? 13 : 16} color="#FFFFFF" weight="bold" />
        </Animated.View>
      ) : icon ? (
        <Icon name={icon} size={17} color={color.muted} />
      ) : null}
      <T v="label" color={on ? '#FFFFFF' : color.ink} numberOfLines={1} style={small && { fontSize: 12.5, letterSpacing: -0.2 }}>
        {label}
      </T>
    </Tap>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: 44,
    paddingHorizontal: 15,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: '#DEDEE4',
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
  },
  small: { paddingHorizontal: 5, gap: 4 },
  on: { backgroundColor: color.black, borderColor: color.black },
});
