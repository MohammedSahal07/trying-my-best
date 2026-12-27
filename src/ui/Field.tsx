import { useState, type ReactNode } from 'react';
import { StyleSheet, TextInput, View, type TextInputProps } from 'react-native';
import { IconButton } from './Button';
import { isArabic, T } from './T';
import { color, font, radius } from './theme';

export function Labelled({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string | null;
  children: ReactNode;
}) {
  return (
    <View style={{ gap: 7 }}>
      <T v="label">{label}</T>
      {children}
      {error ? (
        <T v="small" color={color.danger} role="alert">
          {error}
        </T>
      ) : hint ? (
        <T v="small">{hint}</T>
      ) : null}
    </View>
  );
}

export function TextField({
  label,
  hint,
  error,
  style,
  multiline,
  ...rest
}: Omit<TextInputProps, 'onChange'> & { label: string; hint?: string; error?: string | null }) {
  const [focus, setFocus] = useState(false);
  const arabic = isArabic(String(rest.value ?? ''));
  return (
    <Labelled label={label} hint={hint} error={error}>
      <TextInput
        aria-label={label}
        placeholderTextColor="#8E8E97"
        multiline={multiline}
        {...rest}
        onFocus={(e) => {
          setFocus(true);
          rest.onFocus?.(e);
        }}
        onBlur={(e) => {
          setFocus(false);
          rest.onBlur?.(e);
        }}
        style={[
          styles.input,
          multiline && styles.multiline,
          arabic && { fontFamily: font.arabic, fontSize: 21, textAlign: 'right' },
          focus && styles.focus,
          error ? { borderColor: color.danger } : null,
          style,
        ]}
      />
    </Labelled>
  );
}

/** Reads "12", "12.5" or "12,5". Returns null when the text is not a number. */
export function readNumber(text: string): number | null {
  const n = Number(text.trim().replace(',', '.'));
  return text.trim() === '' || !Number.isFinite(n) || n < 0 ? null : n;
}

export function NumberField({
  label,
  value,
  onChange,
  unit,
  hint,
  error,
  decimal,
  steps,
  placeholder = '0',
  big,
  autoFocus,
  onSubmit,
  testID,
  hideLabel,
}: {
  label: string;
  value: string;
  onChange: (text: string) => void;
  unit?: string;
  hint?: string;
  error?: string | null;
  decimal?: boolean;
  /** Shows minus and plus buttons that move by this amount. */
  steps?: number;
  placeholder?: string;
  big?: boolean;
  autoFocus?: boolean;
  onSubmit?: () => void;
  testID?: string;
  hideLabel?: boolean;
}) {
  const [focus, setFocus] = useState(false);
  const bump = (by: number) => {
    const next = Math.max(0, (readNumber(value) ?? 0) + by);
    onChange(String(Math.round(next * 100) / 100));
  };
  const box = (
    <View
      style={[styles.numberBox, big && styles.numberBoxBig, focus && styles.focus, error ? { borderColor: color.danger } : null]}>
      {steps ? (
        <IconButton
          icon="minus"
          label={`${label}: less`}
          onPress={() => bump(-steps)}
          bg="#FFFFFF"
          size={big ? 48 : 38}
          iconSize={18}
          weight="bold"
        />
      ) : null}
      <View style={styles.numberMiddle}>
        <TextInput
          aria-label={label}
          testID={testID}
          value={value}
          onChangeText={(t) => onChange(t.replace(decimal ? /[^0-9.,]/g : /[^0-9]/g, '').slice(0, 7))}
          inputMode={decimal ? 'decimal' : 'numeric'}
          placeholder={placeholder}
          placeholderTextColor="#A9A9B2"
          autoFocus={autoFocus}
          selectTextOnFocus
          onFocus={() => setFocus(true)}
          onBlur={() => setFocus(false)}
          onSubmitEditing={onSubmit}
          style={[
            styles.number,
            big && styles.numberBig,
            { width: Math.max(big ? 56 : 34, (value || placeholder).length * (big ? 29 : 13) + (big ? 14 : 12)) },
          ]}
        />
        {unit ? <T v={big ? 'body' : 'small'}>{unit}</T> : null}
      </View>
      {steps ? (
        <IconButton
          icon="plus"
          label={`${label}: more`}
          onPress={() => bump(steps)}
          bg="#FFFFFF"
          size={big ? 48 : 38}
          iconSize={18}
          weight="bold"
        />
      ) : null}
    </View>
  );
  if (hideLabel) return box;
  return (
    <Labelled label={label} hint={hint} error={error}>
      {box}
    </Labelled>
  );
}

const styles = StyleSheet.create({
  input: {
    minHeight: 50,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: '#DEDEE4',
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontFamily: font.regular,
    fontSize: 16,
    color: color.ink,
    backgroundColor: '#FFFFFF',
    outlineStyle: 'none' as never,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  focus: { borderColor: color.black },
  numberBox: {
    flexDirection: 'row',
    alignItems: 'center',
    minHeight: 50,
    borderRadius: radius.m,
    borderWidth: 1.5,
    borderColor: 'transparent',
    backgroundColor: color.wash,
    paddingHorizontal: 6,
  },
  numberBoxBig: { minHeight: 84, borderRadius: 24, paddingHorizontal: 16 },
  numberMiddle: { flex: 1, flexDirection: 'row', alignItems: 'baseline', justifyContent: 'center', gap: 4 },
  number: {
    fontFamily: font.medium,
    fontSize: 18,
    color: color.ink,
    textAlign: 'center',
    paddingVertical: 8,
    outlineStyle: 'none' as never,
  },
  numberBig: { fontSize: 44, fontFamily: font.regular, letterSpacing: -1.5, paddingVertical: 6 },
});
