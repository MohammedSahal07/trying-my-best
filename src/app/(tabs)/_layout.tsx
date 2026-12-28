import { Tabs, useFocusEffect, usePathname, useRouter } from 'expo-router';
import { useCallback, useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { GUARD, sectionOf, useHandover } from '@/features/home/handover';
import { launched } from '@/features/home/launch';
import { BottomBar, SideBar } from '@/features/Shell';
import { useLayout } from '@/ui/layout';

export default function TabsLayout() {
  const { wide } = useLayout();
  const router = useRouter();
  // While this layout fades away the address is already that of the home screen. The menu keeps showing the section you left.
  const address = usePathname();
  const [path, setPath] = useState(address);
  if (address !== '/' && address !== path) setPath(address);
  const section = sectionOf(path);
  useEffect(() => {
    if (section) useHandover.setState({ section });
  }, [section]);
  const ready = useHandover((h) => h.ready);
  useFocusEffect(
    useCallback(() => {
      const timer = setTimeout(() => useHandover.setState({ ready: true }), GUARD.section);
      return () => clearTimeout(timer);
    }, [])
  );
  // Opened from a link or a shortcut: the page shows at once, and going home later is not a new launch.
  useEffect(launched, []);
  // Goes back to the home screen, wherever this section was opened from.
  const home = () => {
    useHandover.setState({ swiped: false });
    router.dismissTo('/');
  };
  return (
    <View style={[styles.fill, { pointerEvents: ready ? 'auto' : 'none' }]}>
      <Tabs
        backBehavior="history"
        screenOptions={{
          headerShown: false,
          tabBarPosition: wide ? 'left' : 'bottom',
          sceneStyle: { backgroundColor: '#FFFFFF' },
        }}
        tabBar={({ state, navigateToTab }) => {
          // Tapping a section returns to where you were in it. Tapping it again goes to its dashboard.
          const open = (section: 'deen' | 'wellness') => {
            const tab = state.routes.find((r) => r.name === section);
            if (wide || path.startsWith(`/${section}`) || !tab) router.navigate(`/${section}`);
            else navigateToTab(tab.key);
          };
          return wide ? (
            <SideBar path={path} onSection={open} onHome={home} />
          ) : (
            <BottomBar path={path} onSection={open} onHome={home} />
          );
        }}>
        <Tabs.Screen name="deen" options={{ title: 'My Deen' }} />
        <Tabs.Screen name="wellness" options={{ title: 'My Wellness' }} />
        <Tabs.Screen name="account" options={{ title: 'Account and settings' }} />
      </Tabs>
    </View>
  );
}

const styles = StyleSheet.create({ fill: { flex: 1 } });
