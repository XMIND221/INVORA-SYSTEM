import { Tabs } from 'expo-router';
import { BottomNav } from '@/components/BottomNav';
import { ExperienceCreateProvider } from '@/contexts/ExperienceCreateContext';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import { useTabRouteProtection } from '@/hooks/useTabRouteProtection';
import { isTabVisible } from '@/lib/navigation-engine';
import { colors } from '@/constants/theme';

function tabHref(visible: boolean): null | undefined {
  return visible ? undefined : null;
}

export default function TabsLayout() {
  const resolvedNav = useResolvedNavigation();
  const tabs = resolvedNav.tabs;
  useTabRouteProtection();

  return (
    <ExperienceCreateProvider>
      <Tabs
        tabBar={(props) => <BottomNav {...props} />}
        screenOptions={{
          headerShown: false,
          sceneStyle: { backgroundColor: colors.background },
        }}
      >
      <Tabs.Screen name="accueil" options={{ title: 'Accueil', href: tabHref(isTabVisible('accueil', tabs)) }} />
      <Tabs.Screen
        name="evenements"
        options={{ title: 'Mother Cards', href: tabHref(isTabVisible('evenements', tabs)) }}
      />
      <Tabs.Screen name="wallet" options={{ href: tabHref(isTabVisible('wallet', tabs)), title: 'Accès' }} />
      <Tabs.Screen name="compte" options={{ title: 'Compte', href: tabHref(isTabVisible('compte', tabs)) }} />
      <Tabs.Screen name="scanner" options={{ title: 'Scanner', href: null }} />
      <Tabs.Screen name="finance" options={{ href: null, title: 'Finance' }} />
      </Tabs>
    </ExperienceCreateProvider>
  );
}
