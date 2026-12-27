import { ActivityIndicator, StyleSheet, View, type StyleProp, type ViewStyle } from 'react-native';
import { Icon, type IconName } from './Icon';
import { T } from './T';
import { Tap } from './Tap';
import { color, radius } from './theme';

type ButtonProps = {
  label: string;
  onPress: () => void;
  kind?: 'primary' | 'secondary' | 'quiet' | 'danger';
  icon?: IconName;
  size?: 'm' | 's';
  disabled?: boolean;
  busy?: boolean;
  fill?: boolean;
  style?: StyleProp<ViewStyle>;
  testID?: string;
};

export function Button({
  label,
  onPress,
  kind = 'primary',
  icon,
  size = 'm',
  disabled,
  busy,
  fill,
  style,
  testID,
}: ButtonProps) {
  const ink = kind === 'primary' ? '#FFFFFF' : kind === 'danger' ? color.danger : color.ink;
  return (
    <Tap
      onPress={onPress}
      disabled={disabled || busy}
      testID={testID}
      style={[
        styles.base,
        size === 's' && styles.small,
        kind === 'primary' && { backgroundColor: color.black },
        kind === 'secondary' && styles.secondary,
        kind === 'danger' && { backgroundColor: color.dangerSoft },
        kind === 'quiet' && styles.quiet,
        fill && { alignSelf: 'stretch' },
        style,
      ]}>
      {busy ? (
        <ActivityIndicator size="small" color={ink} />
      ) : icon ? (
        <Icon name={icon} size={size === 's' ? 17 : 20} color={ink} weight="bold" />
      ) : null}
      <T v="label" color={ink} style={size === 'm' && { fontSize: 15 }} numberOfLines={1}>
        {label}
      </T>
    </Tap>
  );
}

export function IconButton({
  icon,
  label,
  onPress,
  tint = color.ink,
  bg = 'transparent',
  size = 44,
  iconSize = 22,
  disabled,
  weight = 'regular',
}: {
  icon: IconName;
  label: string;
  onPress: () => void;
  tint?: string;
  bg?: string;
  size?: number;
  iconSize?: number;
  disabled?: boolean;
  weight?: 'regular' | 'bold' | 'duotone' | 'fill';
}) {
  return (
    <Tap
      aria-label={label}
      onPress={onPress}
      disabled={disabled}
      squeeze={0.9}
      hitSlop={6}
      style={[styles.icon, { width: size, height: size, backgroundColor: bg }]}>
      <View pointerEvents="none">
        <Icon name={icon} size={iconSize} color={tint} weight={weight} />
      </View>
    </Tap>
  );
}

const styles = StyleSheet.create({
  base: {
    minHeight: 50,
    paddingHorizontal: 24,
    borderRadius: radius.pill,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
  },
  small: { minHeight: 40, paddingHorizontal: 16, gap: 7 },
  secondary: { backgroundColor: '#FFFFFF', borderWidth: 1.5, borderColor: '#D9D9DF' },
  quiet: { paddingHorizontal: 10 },
  icon: { borderRadius: radius.pill, alignItems: 'center', justifyContent: 'center' },
});
