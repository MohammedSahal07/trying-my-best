import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { IconButton } from './Button';
import { Icon } from './Icon';
import { color, font, radius } from './theme';

export function SearchField({
  value,
  onChange,
  placeholder,
  testID,
  autoFocus,
}: {
  value: string;
  onChange: (t: string) => void;
  placeholder: string;
  testID?: string;
  autoFocus?: boolean;
}) {
  const [focus, setFocus] = useState(false);
  return (
    <View style={[styles.box, focus && { borderColor: color.black }]}>
      <Icon name="magnifying-glass" size={20} color={color.muted} />
      <TextInput
        aria-label={placeholder}
        testID={testID}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={color.muted}
        autoFocus={autoFocus}
        autoCorrect={false}
        inputMode="search"
        returnKeyType="search"
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        style={styles.input}
      />
      {value ? (
        <IconButton icon="x" label="Clear search" onPress={() => onChange('')} size={36} iconSize={16} weight="bold" />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  box: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    minHeight: 52,
    borderRadius: radius.pill,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: color.wash,
    paddingLeft: 18,
    paddingRight: 8,
  },
  input: {
    flex: 1,
    minWidth: 0,
    fontFamily: font.regular,
    fontSize: 16,
    color: color.ink,
    paddingVertical: 12,
    outlineStyle: 'none' as never,
  },
});
