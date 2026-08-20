import {
  BricolageGrotesque_500Medium,
  BricolageGrotesque_600SemiBold,
  BricolageGrotesque_700Bold,
  useFonts as useBricolageFonts,
} from '@expo-google-fonts/bricolage-grotesque';
import {
  IBMPlexMono_400Regular,
  IBMPlexMono_500Medium,
  IBMPlexMono_600SemiBold,
  useFonts as usePlexMonoFonts,
} from '@expo-google-fonts/ibm-plex-mono';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
} from '@expo-google-fonts/inter';
import {
  Manrope_400Regular,
  Manrope_500Medium,
  Manrope_600SemiBold,
  Manrope_700Bold,
  useFonts as useManropeFonts,
} from '@expo-google-fonts/manrope';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_400Regular_Italic,
  useFonts as usePlayfairFonts,
} from '@expo-google-fonts/playfair-display';
import { BebasNeue_400Regular } from '@expo-google-fonts/bebas-neue';
import {
  Cormorant_400Regular,
  Cormorant_600SemiBold,
  Cormorant_700Bold,
} from '@expo-google-fonts/cormorant';
import {
  DancingScript_400Regular,
  DancingScript_700Bold,
} from '@expo-google-fonts/dancing-script';
import {
  LibreBaskerville_400Regular,
  LibreBaskerville_700Bold,
} from '@expo-google-fonts/libre-baskerville';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as Font from 'expo-font';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useEffect, type ReactNode } from 'react';
import { InteractionManager, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import {
  InvoraExperienceProvider,
  useInvoraExperience,
} from '@/contexts/InvoraExperienceContext';
import { RoleProvider, useRole } from '@/contexts/RoleContext';
import { QueryProvider } from '@/contexts/QueryProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingState } from '@/components/states/LoadingState';
import { ToastProvider } from '@/components/ux/ToastProvider';
import { assertEnv } from '@/lib/env';
import { initSentryMobile } from '@/lib/sentry';
import { isUnauthenticatedRouteAllowed } from '@/lib/auth-gate';
import { consumePostAuthRoute } from '@/lib/post-auth-route';
import { colors,
  createThemedStyles,
} from '@/constants/theme';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { useTheme } from '@/hooks/useTheme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/** Filet de sécurité si une police critique échoue. */
const CRITICAL_FONT_TIMEOUT_MS = 2500;

function AuthGate({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    if (!session && !isUnauthenticatedRouteAllowed(segments as string[])) {
      router.replace('/');
    }
  }, [session, loading, segments, router]);

  if (loading) {
    return (
      <View style={styles.loader}>
        <LoadingState message="Connexion…" />
      </View>
    );
  }

  if (!session) return <>{children}</>;

  return (
    <RoleProvider>
      <InvoraExperienceProvider>
        <PostLoginRedirect />
        {children}
      </InvoraExperienceProvider>
    </RoleProvider>
  );
}

function PostLoginRedirect() {
  const { session, loading } = useAuth();
  const { loading: roleLoading } = useRole();
  const { experience, ready } = useInvoraExperience();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading || roleLoading || !ready || !session) return;
    const inAuth = segments[0] === 'auth';
    if (!inAuth) return;
    const home = experience === 'visiteur' ? '/(tabs)/accueil' : '/(tabs)/accueil';
    void consumePostAuthRoute(home).then((href) => {
      router.replace(href as never);
    });
  }, [session, loading, roleLoading, ready, segments, router, experience]);

  // Push — après interactions, jamais bloquant splash/auth
  useEffect(() => {
    if (!session?.user?.id) return;
    const handle = InteractionManager.runAfterInteractions(() => {
      void import('@/lib/push-registration')
        .then((m) => m.registerForPushNotificationsAsync())
        .catch(() => undefined);
    });
    return () => handle.cancel();
  }, [session?.user?.id]);

  return null;
}

function loadDeferredPackFonts() {
  return Font.loadAsync({
    // Legacy chrome + ADN Mother Cards (serif / Inter) — hors chemin critique Braise.
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
    Cormorant_400Regular,
    Cormorant_600SemiBold,
    Cormorant_700Bold,
    LibreBaskerville_400Regular,
    LibreBaskerville_700Bold,
    BebasNeue_400Regular,
    DancingScript_400Regular,
    DancingScript_700Bold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
}

export default function RootLayout() {
  // Braise critique — Manrope / Bricolage / Plex Mono bloquent le 1er paint.
  const [manropeLoaded] = useManropeFonts({
    Manrope_400Regular,
    Manrope_500Medium,
    Manrope_600SemiBold,
    Manrope_700Bold,
  });
  const [bricolageLoaded] = useBricolageFonts({
    BricolageGrotesque_500Medium,
    BricolageGrotesque_600SemiBold,
    BricolageGrotesque_700Bold,
  });
  const [plexLoaded] = usePlexMonoFonts({
    IBMPlexMono_400Regular,
    IBMPlexMono_500Medium,
    IBMPlexMono_600SemiBold,
  });
  // Playfair reste critique : sectionTitle / Mother Cards serif via fonts.serif*.
  const [playfairLoaded] = usePlayfairFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_400Regular_Italic,
  });

  const criticalReady =
    manropeLoaded && bricolageLoaded && plexLoaded && playfairLoaded;

  useEffect(() => {
    if (!criticalReady) return;
    assertEnv();
    initSentryMobile(process.env.EXPO_PUBLIC_SENTRY_DSN);
    void SplashScreen.hideAsync();

    // Packs Mother Cards / Inter legacy — après 1er paint.
    const handle = InteractionManager.runAfterInteractions(() => {
      void loadDeferredPackFonts().catch(() => undefined);
    });
    return () => handle.cancel();
  }, [criticalReady]);

  useEffect(() => {
    const t = setTimeout(() => {
      void SplashScreen.hideAsync();
    }, CRITICAL_FONT_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);

  if (!criticalReady) {
    return (
      <View style={styles.loader}>
        <LoadingState message="Chargement INVORA…" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ThemedRoot />
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ThemedRoot() {
  const { resolvedScheme } = useTheme();

  return (
    <>
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
      <QueryProvider>
        <AuthProvider>
          <ErrorBoundary>
          <ToastProvider>
          <AuthGate>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.bgBase },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="i" />
              <Stack.Screen name="public" />
              <Stack.Screen name="auth" />
              <Stack.Screen name="legal" />
              <Stack.Screen name="admin" />
              <Stack.Screen name="(tabs)" />
              <Stack.Screen name="design-system" options={{ presentation: 'modal' }} />
            </Stack>
          </AuthGate>
          </ToastProvider>
          </ErrorBoundary>
        </AuthProvider>
      </QueryProvider>
    </>
  );
}

const styles = createThemedStyles(() => ({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.bgBase,
  },
}));
