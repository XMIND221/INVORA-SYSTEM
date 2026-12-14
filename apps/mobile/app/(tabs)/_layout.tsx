import { Tabs } from 'expo-router';
import { View } from 'react-native';
import { BottomNav } from '@/components/BottomNav';
import { SignupTutorialHost } from '@/components/tutorial/SignupTutorialHost';
import { ExperienceCreateProvider } from '@/contexts/ExperienceCreateContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useRole } from '@/contexts/RoleContext';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import { useTabRouteProtection } from '@/hooks/useTabRouteProtection';
import { getTabLabel, isTabVisible } from '@/lib/navigation-engine';
import { colors } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export default function TabsLayout() {
  useTheme();
  const resolvedNav = useResolvedNavigation();
  const tabs = resolvedNav.tabs;
  const { ready: experienceReady } = useInvoraExperience();
  const { loading: roleLoading } = useRole();
  useTabRouteProtection();

  // Au démarrage à froid l'espace (visiteur / organisateur) n'est pas encore connu : on ne masque
  // aucun onglet avant, sinon le changement de configuration ramène un lien direct vers l'accueil.
  const navSettled = experienceReady && !roleLoading;
  const tabHref = (visible: boolean): null | undefined =>
    !navSettled || visible ? undefined : null;

  return (
    <ExperienceCreateProvider>
      <View style={{ flex: 1 }}>
        <Tabs
          tabBar={(props) => <BottomNav {...props} />}
          screenOptions={{
            headerShown: false,
            sceneStyle: { backgroundColor: colors.bgBase, flex: 1 },
          }}
        >
          <Tabs.Screen
            name="accueil"
            options={{
              title: getTabLabel('accueil', tabs, 'Accueil'),
              href: tabHref(isTabVisible('accueil', tabs)),
            }}
          />
          <Tabs.Screen
            name="explorer"
            options={{ title: 'Explorer', href: tabHref(isTabVisible('explorer', tabs)) }}
          />
          <Tabs.Screen
            name="evenements"
            options={{ title: 'Événements', href: tabHref(isTabVisible('evenements', tabs)) }}
          />
          <Tabs.Screen
            name="invitations"
            options={{ title: 'Accès', href: tabHref(isTabVisible('invitations', tabs)) }}
          />
          <Tabs.Screen name="statistiques" options={{ title: 'Suivi', href: null }} />
          {/* Pas de `href: null` : le navigateur refuserait la route et renverrait à l'accueil
              (Profil → « Mes accès »). La barre BottomNav décide seule des onglets affichés. */}
          <Tabs.Screen name="wallet" options={{ title: 'Mes accès' }} />
          <Tabs.Screen
            name="compte"
            options={{ title: 'Profil', href: tabHref(isTabVisible('compte', tabs)) }}
          />
          <Tabs.Screen name="scanner" options={{ title: 'Scanner', href: null }} />
          <Tabs.Screen name="finance" options={{ href: null, title: 'Finance' }} />
        </Tabs>
        <SignupTutorialHost />
      </View>
    </ExperienceCreateProvider>
  );
}
