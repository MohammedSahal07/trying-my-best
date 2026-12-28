import { Tabs, usePathname, useRouter } from 'expo-router';
import { useEffect } from 'react';
import { launched } from '@/features/home/launch';
import { BottomBar, SideBar } from '@/features/Shell';
import { useLayout } from '@/ui/layout';

export default function TabsLayout() {
  const { wide } = useLayout();
  const router = useRouter();
  const path = usePathname();
  // Opened from a link or a shortcut: the page shows at once, and going home later is not a new launch.
  useEffect(launched, []);
  // Goes back to the home screen, wherever this section was opened from.
  const home = () => router.dismissTo('/');
  return (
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
        return wide ? <SideBar onSection={open} onHome={home} /> : <BottomBar onSection={open} onHome={home} />;
      }}>
      <Tabs.Screen name="deen" options={{ title: 'My Deen' }} />
      <Tabs.Screen name="wellness" options={{ title: 'My Wellness' }} />
      <Tabs.Screen name="account" options={{ title: 'Account and settings' }} />
    </Tabs>
  );
}
