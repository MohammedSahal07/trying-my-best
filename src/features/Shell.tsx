import { usePathname, useRouter, type Href } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import Animated, { useAnimatedStyle, useSharedValue, withSpring } from 'react-native-reanimated';
import { useData } from '@/data/store';
import { useSync } from '@/data/sync';
import { Icon, type IconName } from '@/ui/Icon';
import { useInset } from '@/ui/layout';
import { T } from '@/ui/T';
import { Tap } from '@/ui/Tap';
import { color, radius, SLIDE } from '@/ui/theme';

type Section = 'deen' | 'wellness';
const SECTIONS: { id: Section; label: string; icon: IconName; links: { href: string; label: string; icon: IconName }[] }[] = [
  {
    id: 'deen',
    label: 'My Deen',
    icon: 'star-and-crescent',
    links: [
      { href: '/deen/salah', label: 'Salah', icon: 'mosque' },
      { href: '/deen/qada', label: 'Qada', icon: 'clock-counter-clockwise' },
      { href: '/deen/quran', label: 'Qur’an', icon: 'book-open-text' },
      { href: '/deen/dhikr', label: 'Dhikr', icon: 'beads' },
      { href: '/deen/dua', label: 'Du’a', icon: 'hand-heart' },
      { href: '/deen/commitments', label: 'Personal Commitments', icon: 'shield-check' },
    ],
  },
  {
    id: 'wellness',
    label: 'My Wellness',
    icon: 'heartbeat',
    links: [
      { href: '/wellness/workouts', label: 'Workouts', icon: 'barbell' },
      { href: '/wellness/food', label: 'Food', icon: 'bowl-food' },
    ],
  },
];

const currentSection = (path: string): Section | null =>
  path.startsWith('/wellness') ? 'wellness' : path.startsWith('/deen') ? 'deen' : null;

/** Says where records are kept right now. Uses only what the app really knows. */
export function useSaveState(): { text: string; icon: IconName } {
  const { configured, signedIn, phase } = useSync();
  const { pending, persistent } = useData();
  if (!persistent) return { text: 'Not being saved', icon: 'warning-circle' };
  if (!configured || !signedIn) return { text: 'Saved on this device', icon: 'device-mobile' };
  if (phase === 'offline') return { text: pending ? 'Offline. Will sync later' : 'Offline', icon: 'cloud-slash' };
  if (phase === 'error') return { text: 'Sync needs attention', icon: 'warning-circle' };
  if (phase === 'syncing' || pending) return { text: 'Syncing', icon: 'arrows-clockwise' };
  return { text: 'Synced', icon: 'cloud-check' };
}

type BarProps = { onSection: (s: Section) => void; onHome: () => void };

/** Phones: home and the two main sections at the bottom of the screen. */
export function BottomBar({ onSection, onHome }: BarProps) {
  const inset = useInset();
  const path = usePathname();
  const active = currentSection(path);
  const [width, setWidth] = useState(0);
  const half = (width - 8) / 2;
  const x = useSharedValue(0);
  const placed = useRef(false);
  useEffect(() => {
    if (half <= 0) return;
    const to = active === 'wellness' ? half : 0;
    // The first time it simply appears in the right place. After that it slides.
    x.set(placed.current ? withSpring(to, SLIDE) : to);
    placed.current = true;
  }, [active, half, x]);
  const marker = useAnimatedStyle(() => ({ transform: [{ translateX: x.value }] }));
  return (
    <View style={[styles.bottom, { paddingBottom: inset('bottom', 10) }]}>
      <Tap aria-label="Home" testID="go-home" squeeze={0.92} onPress={onHome} style={styles.home}>
        <Icon name="house" size={23} color={color.body} />
      </Tap>
      <View role="tablist" style={styles.switch} onLayout={(e) => setWidth(e.nativeEvent.layout.width)}>
        {active && half > 0 ? <Animated.View style={[styles.marker, { width: half }, marker]} /> : null}
        {SECTIONS.map((s) => {
          const on = active === s.id;
          return (
            <Tap
              key={s.id}
              role="tab"
              aria-selected={on}
              aria-label={s.label}
              testID={`tab-${s.id}`}
              onPress={() => onSection(s.id)}
              style={styles.switchItem}>
              {/* On the narrowest phones there is only room for the words. */}
              {half > 0 && half < 128 ? null : (
                <Icon name={s.icon} size={21} color={on ? '#FFFFFF' : color.muted} weight={on ? 'fill' : 'regular'} />
              )}
              <T v="label" style={{ fontSize: 15 }} color={on ? '#FFFFFF' : color.body}>
                {s.label}
              </T>
            </Tap>
          );
        })}
      </View>
    </View>
  );
}

/** Computers and tablets: a side menu with both sections and everything inside them. */
export function SideBar({ onSection, onHome }: BarProps) {
  const path = usePathname();
  const router = useRouter();
  const active = currentSection(path);
  const save = useSaveState();
  return (
    <View style={styles.side} role="navigation" aria-label="Main">
      <View style={{ gap: 10 }}>
        <T v="h2" style={styles.brand}>
          Trying My Best
        </T>
        <Tap testID="go-home" onPress={onHome} style={styles.sideMain}>
          <Icon name="house" size={22} color={color.ink} />
          <T v="h3">Home</T>
        </Tap>
      </View>
      {SECTIONS.map((s) => {
        const on = path === `/${s.id}`;
        return (
          <View key={s.id} style={{ gap: 2 }}>
            <Tap
              onPress={() => onSection(s.id)}
              aria-current={on ? 'page' : undefined}
              testID={`tab-${s.id}`}
              style={[styles.sideMain, on && { backgroundColor: color.black }]}>
              <Icon name={s.icon} size={22} color={on ? '#FFFFFF' : color.ink} weight={active === s.id ? 'fill' : 'regular'} />
              <T v="h3" color={on ? '#FFFFFF' : color.ink}>
                {s.label}
              </T>
            </Tap>
            {s.links.map((l) => {
              const here = path.startsWith(l.href);
              return (
                <Tap
                  key={l.href}
                  onPress={() => router.navigate(l.href as Href)}
                  aria-current={here ? 'page' : undefined}
                  style={[styles.sideLink, here && { backgroundColor: color.wash }]}>
                  <Icon name={l.icon} size={19} color={here ? color.ink : color.muted} weight={here ? 'duotone' : 'regular'} />
                  <T v="label" color={here ? color.ink : color.body}>
                    {l.label}
                  </T>
                </Tap>
              );
            })}
          </View>
        );
      })}
      <View style={{ flex: 1 }} />
      <Tap
        onPress={() => router.navigate('/account')}
        style={[styles.sideLink, { minHeight: 54 }]}
        aria-label={`Account and settings. ${save.text}`}>
        <Icon name="user-circle" size={26} color={color.ink} weight="duotone" />
        <View>
          <T v="label">Account and settings</T>
          <T v="tiny">{save.text}</T>
        </View>
      </Tap>
    </View>
  );
}

const styles = StyleSheet.create({
  bottom: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: color.line,
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
  },
  home: {
    width: 58,
    height: 58,
    borderRadius: radius.pill,
    backgroundColor: color.wash,
    alignItems: 'center',
    justifyContent: 'center',
  },
  switch: {
    flexDirection: 'row',
    flex: 1,
    maxWidth: 460,
    backgroundColor: color.wash,
    borderRadius: radius.pill,
    padding: 4,
  },
  marker: { position: 'absolute', top: 4, bottom: 4, left: 4, backgroundColor: color.black, borderRadius: radius.pill },
  switchItem: {
    flex: 1,
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 9,
    borderRadius: radius.pill,
  },
  side: {
    width: 268,
    height: '100%',
    backgroundColor: '#FFFFFF',
    borderRightWidth: 1,
    borderRightColor: color.line,
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 18,
    gap: 18,
  },
  brand: { paddingHorizontal: 14 },
  sideMain: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 50,
    paddingHorizontal: 14,
    borderRadius: radius.pill,
  },
  sideLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    minHeight: 42,
    paddingHorizontal: 16,
    borderRadius: radius.pill,
  },
});
