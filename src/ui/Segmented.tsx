import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { tick } from './haptics';
import { useLayout } from './layout';
import { T } from './T';
import { Tap } from './Tap';
import { color, radius, SLIDE } from './theme';

/** A row of choices with a marker that slides to the chosen one. */
export function Segmented<V extends string>({
  options,
  value,
  onChange,
  label,
}: {
  options: { value: V; label: string }[];
  value: V;
  onChange: (v: V) => void;
  label: string;
}) {
  const { small } = useLayout();
  const [width, setWidth] = useState(0);
  const index = Math.max(
    0,
    options.findIndex((o) => o.value === value)
  );
  const slot = width ? (width - 8) / options.length : 0;
  const x = useSharedValue(0);
  const ready = useSharedValue(false);

  useEffect(() => {
    if (!slot) return;
    x.value = ready.value ? withSpring(index * slot, SLIDE) : index * slot;
    ready.value = true;
  }, [index, slot, x, ready]);

  const marker = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));

  return (
    <View role="radiogroup" aria-label={label} style={styles.track} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
      {slot ? <Animated.View style={[styles.marker, { width: slot }, marker]} /> : null}
      {options.map((o) => {
        const on = o.value === value;
        return (
          <Tap
            key={o.value}
            role="radio"
            aria-checked={on}
            aria-label={o.label}
            squeeze={0.96}
            onPress={() => {
              tick();
              onChange(o.value);
            }}
            style={[styles.item, small && { paddingHorizontal: 1 }]}>
            <T
              v="label"
              color={on ? '#FFFFFF' : color.body}
              numberOfLines={1}
              style={small && options.length > 4 && { fontSize: 12.5, letterSpacing: -0.2 }}>
              {o.label}
            </T>
          </Tap>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    flexDirection: 'row',
    backgroundColor: color.wash,
    borderRadius: radius.pill,
    padding: 4,
    alignSelf: 'stretch',
  },
  marker: {
    position: 'absolute',
    top: 4,
    bottom: 4,
    left: 4,
    borderRadius: radius.pill,
    backgroundColor: color.black,
  },
  item: {
    flex: 1,
    minHeight: 40,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
    borderRadius: radius.pill,
  },
});
