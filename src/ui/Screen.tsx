import { useRouter, type Href } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, View } from 'react-native';
import Animated, { FadeIn, ReduceMotion } from 'react-native-reanimated';
import { useHandover } from '@/features/home/handover';
import { IconButton } from './Button';
import { Icon, type IconName } from './Icon';
import { useInset, useLayout } from './layout';
import { T } from './T';
import { Tap } from './Tap';
import { color, radius, type Hue } from './theme';

export function useGoBack(fallback: Href) {
  const router = useRouter();
  return () => (router.canGoBack() ? router.back() : router.replace(fallback));
}

/** Fills the page and, on phones, moves its lower edge up so the keyboard never covers a field or a Save button. */
export function KeyboardSpace({ children }: { children: ReactNode }) {
  const inset = useInset();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'web' ? undefined : 'padding'} style={styles.page}>
      {children}
      {/* Keeps the clock and battery readable when the page scrolls behind them. */}
      <View pointerEvents="none" style={[styles.statusBar, { height: inset('top') }]} />
    </KeyboardAvoidingView>
  );
}

/** The frame around every screen: safe areas, title, back button and a comfortable reading width. */
export function Screen({
  title,
  subtitle,
  back,
  right,
  children,
  full,
  footer,
}: {
  title: string;
  subtitle?: string;
  /** Where "back" goes when the screen was opened directly from a link. */
  back?: Href;
  right?: ReactNode;
  children: ReactNode;
  /** Uses more width on large screens. For dashboards. */
  full?: boolean;
  footer?: ReactNode;
}) {
  const inset = useInset();
  const { wide, compact } = useLayout();
  const goBack = useGoBack(back ?? '/deen');
  // A dashboard opened from the home screen already fades in as a whole.
  const [fades] = useState(() => Platform.OS === 'web' && useHandover.getState().ready);
  const maxWidth = full ? 1120 : 720;
  const side = compact ? 18 : 32;
  return (
    <KeyboardSpace>
      <ScrollView
        keyboardShouldPersistTaps="handled"
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingTop: inset('top', wide ? 30 : 10), paddingBottom: 48, alignItems: 'center' }}>
        <Animated.View
          entering={fades ? FadeIn.duration(220).reduceMotion(ReduceMotion.System) : undefined}
          style={{ width: '100%', maxWidth: maxWidth + side * 2, paddingHorizontal: side, gap: 26 }}>
          <View style={{ gap: back ? 6 : 0 }}>
            {back ? (
              <View style={styles.bar}>
                <IconButton icon="caret-left" label="Back" onPress={goBack} bg={color.wash} iconSize={20} weight="bold" />
                <View style={{ flex: 1 }} />
                {right}
              </View>
            ) : null}
            <View style={styles.titleRow}>
              <View style={{ flex: 1, gap: 2 }}>
                <T v="title" heading={1}>
                  {title}
                </T>
                {subtitle ? <T v="body">{subtitle}</T> : null}
              </View>
              {back ? null : right}
            </View>
          </View>
          {children}
        </Animated.View>
      </ScrollView>
      {footer ? (
        <View style={styles.footer}>
          <View style={{ width: '100%', maxWidth: maxWidth, gap: 10 }}>{footer}</View>
        </View>
      ) : null}
    </KeyboardSpace>
  );
}

export function Section({
  title,
  action,
  children,
  gap = 14,
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  gap?: number;
}) {
  return (
    <View style={{ gap }}>
      {title ? (
        <View style={styles.sectionHead}>
          <T v="h2" heading={2} style={{ flex: 1 }}>
            {title}
          </T>
          {action}
        </View>
      ) : null}
      {children}
    </View>
  );
}

export const Divider = () => <View style={{ height: 1, backgroundColor: color.line }} />;

/** A round, softly coloured badge around an icon. */
export function Badge({ icon, hue, size = 44 }: { icon: IconName; hue: Hue; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        backgroundColor: hue.soft,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
      <Icon name={icon} size={size * 0.54} color={hue.deep} weight="duotone" />
    </View>
  );
}

/** One line in a list. */
export function Row({
  left,
  title,
  note,
  value,
  onPress,
  right,
  label,
}: {
  left?: ReactNode;
  title: string;
  note?: string;
  value?: string;
  onPress?: () => void;
  right?: ReactNode;
  label?: string;
}) {
  const inner = (
    <>
      {left}
      <View style={{ flex: 1, gap: 1 }}>
        <T v="h3" style={{ fontSize: 15.5 }}>
          {title}
        </T>
        {note ? <T v="small">{note}</T> : null}
      </View>
      {value ? (
        <T v="label" tabular style={{ fontSize: 15 }}>
          {value}
        </T>
      ) : null}
    </>
  );
  if (!onPress)
    return (
      <View style={styles.row}>
        {inner}
        {right}
      </View>
    );
  const main = (
    <Tap
      onPress={onPress}
      squeeze={0.985}
      style={[styles.row, { flex: right ? 1 : undefined }]}
      aria-label={label ?? [title, value, note].filter(Boolean).join('. ')}>
      {inner}
      {right ? null : <Icon name="caret-right" size={15} weight="bold" color="#A0A0A9" />}
    </Tap>
  );
  // A button may not sit inside another button, so extra controls stand next to it.
  return right ? (
    <View style={{ flexDirection: 'row', alignItems: 'center' }}>
      {main}
      {right}
    </View>
  ) : (
    main
  );
}

/** Rows with a thin line between them. */
export function List({ children }: { children: ReactNode[] }) {
  const items = children.flat().filter(Boolean);
  return (
    <View>
      {items.map((c, i) => (
        <View key={i} style={i > 0 && styles.divided}>
          {c}
        </View>
      ))}
    </View>
  );
}

export function Empty({
  icon,
  hue,
  title,
  body,
  children,
}: {
  icon: IconName;
  hue: Hue;
  title: string;
  body: string;
  children?: ReactNode;
}) {
  return (
    <View style={styles.empty}>
      <Badge icon={icon} hue={hue} size={64} />
      <View style={{ gap: 4, alignItems: 'center', maxWidth: 380 }}>
        <T v="h3" center>
          {title}
        </T>
        <T center>{body}</T>
      </View>
      {children}
    </View>
  );
}

export function Note({
  children,
  tone = 'plain',
  icon = 'info',
}: {
  children: ReactNode;
  tone?: 'plain' | 'warn' | 'good' | 'bad';
  icon?: IconName;
}) {
  const look = {
    plain: [color.wash, color.body],
    warn: [color.warnSoft, color.warnInk],
    good: [color.goodSoft, color.good],
    bad: [color.dangerSoft, color.danger],
  }[tone];
  return (
    <View style={[styles.note, { backgroundColor: look[0] }]}>
      <View style={{ paddingTop: 1 }}>
        <Icon name={icon} size={19} color={look[1]} />
      </View>
      <View style={{ flex: 1, gap: 8 }}>
        {typeof children === 'string' ? (
          <T v="small" color={look[1]}>
            {children}
          </T>
        ) : (
          children
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: color.bg },
  statusBar: { position: 'absolute', top: 0, left: 0, right: 0, backgroundColor: color.bg },
  bar: { flexDirection: 'row', alignItems: 'center', minHeight: 48 },
  titleRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, minHeight: 48, paddingTop: 4 },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 32 },
  footer: {
    borderTopWidth: 1,
    borderTopColor: color.line,
    paddingHorizontal: 18,
    paddingVertical: 12,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, minHeight: 62, paddingVertical: 9 },
  divided: { borderTopWidth: 1, borderTopColor: color.line },
  empty: {
    alignItems: 'center',
    gap: 16,
    paddingVertical: 34,
    paddingHorizontal: 20,
    borderRadius: radius.l,
    borderWidth: 1.5,
    borderColor: color.line,
    borderStyle: 'dashed',
  },
  note: { flexDirection: 'row', gap: 10, borderRadius: radius.m, padding: 14 },
});
