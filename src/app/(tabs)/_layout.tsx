import { Tabs, usePathname, useRouter } from 'expo-router';
import { BottomBar, SideBar } from '@/features/Shell';
import { useLayout } from '@/ui/layout';

export default function TabsLayout() {
  const { wide } = useLayout();
  const router = useRouter();
  const path = usePathname();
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
        return wide ? <SideBar onSection={open} /> : <BottomBar onSection={open} />;
      }}>
      <Tabs.Screen name="deen" options={{ title: 'My Deen' }} />
      <Tabs.Screen name="wellness" options={{ title: 'My Wellness' }} />
      <Tabs.Screen name="account" options={{ title: 'Account and settings' }} />
    </Tabs>
  );
}
