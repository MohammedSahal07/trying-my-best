import { useEffect, useState, type ReactNode } from 'react';
import { KeyboardAvoidingView, Modal, Platform, Pressable, ScrollView, StyleSheet, View } from 'react-native';
import Animated, {
  Easing,
  interpolate,
  ReduceMotion,
  useAnimatedStyle,
  useSharedValue,
  withTiming,
} from 'react-native-reanimated';
import { IconButton } from './Button';
import { useInset, useLayout } from './layout';
import { T } from './T';
import { color, radius } from './theme';

const OUT_MS = 180;

/** Slides up from the bottom on phones and opens as a centred window on larger screens. */
export function Sheet({
  open,
  onClose,
  title,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  const [mounted, setMounted] = useState(open);
  const { compact, height } = useLayout();
  const inset = useInset();
  const t = useSharedValue(0);

  if (open && !mounted) setMounted(true);

  useEffect(() => {
    if (open) {
      t.value = withTiming(1, {
        duration: 300,
        easing: Easing.out(Easing.cubic),
        reduceMotion: ReduceMotion.System,
      });
      return;
    }
    t.value = withTiming(0, { duration: OUT_MS, reduceMotion: ReduceMotion.System });
    const timer = setTimeout(() => setMounted(false), OUT_MS);
    return () => clearTimeout(timer);
  }, [open, t]);

  const backdrop = useAnimatedStyle(() => ({ opacity: t.value }));
  const panel = useAnimatedStyle(() => ({
    opacity: compact ? 1 : t.value,
    transform: compact
      ? [{ translateY: interpolate(t.value, [0, 1], [height * 0.6, 0]) }]
      : [{ translateY: interpolate(t.value, [0, 1], [18, 0]) }, { scale: interpolate(t.value, [0, 1], [0.97, 1]) }],
  }));

  if (!mounted) return null;
  return (
    <Modal transparent visible animationType="none" onRequestClose={onClose} statusBarTranslucent>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'web' ? undefined : 'padding'}
        style={[styles.host, compact ? styles.hostPhone : styles.hostWide]}>
        <Animated.View style={[StyleSheet.absoluteFill, styles.backdrop, backdrop]}>
          <Pressable style={StyleSheet.absoluteFill} onPress={onClose} aria-label="Close" />
        </Animated.View>
        <Animated.View
          role="dialog"
          aria-label={title}
          aria-modal
          style={[
            styles.panel,
            compact ? styles.panelPhone : styles.panelWide,
            { maxHeight: height * (compact ? 0.92 : 0.88) },
            panel,
          ]}>
          <View style={styles.head}>
            <T v="h2" heading={2} style={{ flex: 1 }}>
              {title}
            </T>
            <IconButton icon="x" label="Close" onPress={onClose} bg={color.wash} size={40} iconSize={18} weight="bold" />
          </View>
          <ScrollView
            keyboardShouldPersistTaps="handled"
            style={{ flexShrink: 1 }}
            contentContainerStyle={[styles.body, !footer && { paddingBottom: compact ? inset('bottom', 24) : 28 }]}>
            {children}
          </ScrollView>
          {footer ? (
            <View style={[styles.footer, { paddingBottom: compact ? inset('bottom', 16) : 20 }]}>{footer}</View>
          ) : null}
        </Animated.View>
      </KeyboardAvoidingView>
    </Modal>
  );
}

const styles = StyleSheet.create({
  host: { flex: 1 },
  hostPhone: { justifyContent: 'flex-end' },
  hostWide: { justifyContent: 'center', alignItems: 'center', padding: 24 },
  backdrop: { backgroundColor: 'rgba(0,0,0,0.42)' },
  panel: { backgroundColor: '#FFFFFF', overflow: 'hidden' },
  panelPhone: { borderTopLeftRadius: radius.l, borderTopRightRadius: radius.l },
  panelWide: { borderRadius: radius.l, width: '100%', maxWidth: 520 },
  head: { flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 22, paddingTop: 18, paddingBottom: 10 },
  body: { paddingHorizontal: 22, paddingTop: 6, paddingBottom: 18, gap: 18 },
  footer: { paddingHorizontal: 22, paddingTop: 12, borderTopWidth: 1, borderTopColor: color.line, gap: 10 },
});
