import { ScrollView } from 'react-native';
import { Chip } from './Chip';

/** Choices in one line that scrolls sideways. Only one can be on. */
export function ChipRow<V extends string>({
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
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      keyboardShouldPersistTaps="handled"
      role="radiogroup"
      aria-label={label}
      style={{ marginHorizontal: -18, flexGrow: 0 }}
      contentContainerStyle={{ gap: 8, paddingHorizontal: 18 }}>
      {options.map((o) => (
        <Chip key={o.value} role="radio" label={o.label} on={o.value === value} onPress={() => onChange(o.value)} />
      ))}
    </ScrollView>
  );
}
