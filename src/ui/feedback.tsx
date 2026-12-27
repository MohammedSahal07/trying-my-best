import { useEffect } from 'react';
import { Keyboard, Platform, StyleSheet, View } from 'react-native';
import Animated, { FadeInDown, FadeOutDown, ReduceMotion } from 'react-native-reanimated';
import { create } from 'zustand';
import { Button } from './Button';
import { success } from './haptics';
import { Icon } from './Icon';
import { useInset, useLayout } from './layout';
import { Sheet } from './Sheet';
import { T } from './T';
import { Tap } from './Tap';
import { radius } from './theme';

/* ---------- Short messages after an action ---------- */

type ToastData = { id: number; text: string; tone: 'ok' | 'error'; action?: { label: string; run: () => void } };
const useToast = create<{ toast: ToastData | null }>(() => ({ toast: null }));
let nextId = 1;

/** On touch screens the keyboard would hide the message, so it closes first. */
const closeKeyboard = () => {
  if (Platform.OS !== 'web' || window.matchMedia('(pointer: coarse)').matches) Keyboard.dismiss();
};

export function toast(text: string, action?: ToastData['action']) {
  success();
  closeKeyboard();
  useToast.setState({ toast: { id: nextId++, text, tone: 'ok', action } });
}
export function toastError(text: string) {
  closeKeyboard();
  useToast.setState({ toast: { id: nextId++, text, tone: 'error' } });
}
const hide = (id: number) => useToast.setState((s) => (s.toast?.id === id ? { toast: null } : s));

export function ToastHost() {
  const item = useToast((s) => s.toast);
  const inset = useInset();
  const { wide } = useLayout();

  useEffect(() => {
    if (!item) return;
    const timer = setTimeout(() => hide(item.id), item.action ? 6500 : 3800);
    return () => clearTimeout(timer);
  }, [item]);

  return (
    <View pointerEvents="box-none" style={[styles.host, { bottom: inset('bottom', wide ? 28 : 92) }]}>
      {item ? (
        <Animated.View
          key={item.id}
          role={item.tone === 'error' ? 'alert' : 'status'}
          aria-live="polite"
          entering={FadeInDown.duration(220).reduceMotion(ReduceMotion.System)}
          exiting={FadeOutDown.duration(160).reduceMotion(ReduceMotion.System)}
          style={styles.toast}>
          <Icon
            name={item.tone === 'error' ? 'warning-circle' : 'check-circle'}
            size={22}
            weight="fill"
            color={item.tone === 'error' ? '#FFB4AE' : '#6EE7B7'}
          />
          <T v="small" color="#FFFFFF" style={{ flex: 1, fontSize: 14, lineHeight: 20 }}>
            {item.text}
          </T>
          {item.action ? (
            <Tap
              onPress={() => {
                item.action?.run();
                hide(item.id);
              }}
              style={styles.action}>
              <T v="label" color="#000000">
                {item.action.label}
              </T>
            </Tap>
          ) : null}
        </Animated.View>
      ) : null}
    </View>
  );
}

/* ---------- "Are you sure?" ---------- */

type Ask = { title: string; body: string; confirm: string; danger?: boolean; run: () => void };
const useAsk = create<{ ask: Ask | null; open: boolean }>(() => ({ ask: null, open: false }));
export const confirm = (ask: Ask) => useAsk.setState({ ask, open: true });

export function ConfirmHost() {
  const { ask, open } = useAsk();
  const close = () => useAsk.setState({ open: false });
  return (
    <Sheet
      open={open}
      onClose={close}
      title={ask?.title ?? ''}
      footer={
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Button label="Cancel" kind="secondary" onPress={close} style={{ flex: 1 }} />
          <Button
            label={ask?.confirm ?? ''}
            kind={ask?.danger ? 'danger' : 'primary'}
            style={{ flex: 1 }}
            testID="confirm"
            onPress={() => {
              close();
              ask?.run();
            }}
          />
        </View>
      }>
      <T>{ask?.body}</T>
    </Sheet>
  );
}

const styles = StyleSheet.create({
  host: { position: 'absolute', left: 16, right: 16, alignItems: 'center', zIndex: 50 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 11,
    backgroundColor: '#000000',
    borderRadius: radius.m + 4,
    paddingLeft: 16,
    paddingRight: 10,
    paddingVertical: 10,
    minHeight: 54,
    maxWidth: 480,
    width: '100%',
  },
  action: {
    backgroundColor: '#FFFFFF',
    borderRadius: radius.pill,
    paddingHorizontal: 14,
    minHeight: 34,
    justifyContent: 'center',
  },
});
