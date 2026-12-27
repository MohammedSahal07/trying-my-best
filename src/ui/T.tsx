import type { ReactNode } from 'react';
import { StyleSheet, Text, type TextProps, type TextStyle } from 'react-native';
import { color as c, font } from './theme';

const ARABIC = /[\u0600-\u06FF\u0750-\u077F\uFB50-\uFDFF\uFE70-\uFEFF]/;
export const isArabic = (s: string) => ARABIC.test(s);

const styles = StyleSheet.create({
  hero: { fontFamily: font.light, fontSize: 56, lineHeight: 62, letterSpacing: -2 },
  figure: { fontFamily: font.regular, fontSize: 30, lineHeight: 36, letterSpacing: -0.8 },
  title: { fontFamily: font.medium, fontSize: 30, lineHeight: 37, letterSpacing: -0.8 },
  h2: { fontFamily: font.medium, fontSize: 20, lineHeight: 27, letterSpacing: -0.3 },
  h3: { fontFamily: font.medium, fontSize: 16, lineHeight: 22, letterSpacing: -0.1 },
  body: { fontFamily: font.regular, fontSize: 15, lineHeight: 23 },
  label: { fontFamily: font.medium, fontSize: 14, lineHeight: 20 },
  small: { fontFamily: font.regular, fontSize: 13, lineHeight: 19 },
  tiny: { fontFamily: font.regular, fontSize: 11.5, lineHeight: 15 },
  arabic: { fontFamily: font.arabic, fontSize: 24, lineHeight: 44 },
});

export type TextVariant = keyof typeof styles;

export type TProps = Omit<TextProps, 'children'> & {
  v?: TextVariant;
  color?: string;
  center?: boolean;
  medium?: boolean;
  tabular?: boolean;
  heading?: 1 | 2 | 3;
  children?: ReactNode;
};

export function T({ v = 'body', color, center, medium, tabular, heading, style, ...rest }: TProps) {
  const own: TextStyle = {
    color: color ?? (v === 'body' ? c.body : v === 'small' || v === 'tiny' ? c.muted : c.ink),
    ...(center && { textAlign: 'center' as const }),
    ...(medium && { fontFamily: font.medium }),
    ...(tabular && { fontVariant: ['tabular-nums' as const] }),
  };
  return (
    <Text
      {...rest}
      style={[styles[v], own, style]}
      {...(heading ? { role: 'heading' as const, 'aria-level': heading } : null)}
    />
  );
}
