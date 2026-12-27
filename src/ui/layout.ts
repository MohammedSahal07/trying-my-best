import { Platform, useWindowDimensions, type DimensionValue } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

export function useLayout() {
  const { width, height } = useWindowDimensions();
  return { width, height, compact: width < 600, small: width < 360, wide: width >= 960 };
}

type Side = 'top' | 'bottom' | 'left' | 'right';

/** Padding that clears notches and home bars. Browsers use CSS for this, phones use measured numbers. */
export function useInset(): (side: Side, extra?: number) => DimensionValue {
  const insets = useSafeAreaInsets();
  return (side, extra = 0) =>
    Platform.OS === 'web' ? (`calc(env(safe-area-inset-${side}, 0px) + ${extra}px)` as DimensionValue) : insets[side] + extra;
}
