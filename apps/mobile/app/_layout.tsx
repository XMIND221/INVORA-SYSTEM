import {
  BebasNeue_400Regular,
  useFonts as useBebasFonts,
} from '@expo-google-fonts/bebas-neue';
import {
  Cormorant_400Regular,
  Cormorant_600SemiBold,
  Cormorant_700Bold,
  useFonts as useCormorantFonts,
} from '@expo-google-fonts/cormorant';
import {
  DancingScript_400Regular,
  DancingScript_700Bold,
  useFonts as useDancingFonts,
} from '@expo-google-fonts/dancing-script';
import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts as useInterFonts,
} from '@expo-google-fonts/inter';
import {
  LibreBaskerville_400Regular,
  LibreBaskerville_700Bold,
  useFonts as useLibreFonts,
} from '@expo-google-fonts/libre-baskerville';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_400Regular_Italic,
  useFonts as usePlayfairFonts,
} from '@expo-google-fonts/playfair-display';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_600SemiBold,
  SpaceGrotesk_700Bold,
  useFonts as useSpaceGroteskFonts,
} from '@expo-google-fonts/space-grotesk';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect, type ReactNode } from 'react';
import { StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import { RoleProvider, useRole } from '@/contexts/RoleContext';
import { QueryProvider } from '@/contexts/QueryProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { LoadingState } from '@/components/states/LoadingState';
import { assertEnv } from '@/lib/env';
import { consumePostAuthRoute } from '@/lib/post-auth-route';
import { colors } from '@/constants/theme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

function AuthGate({ children }: { children: ReactNode }) {
  const { session, loading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading) return;
    const root = segments[0];
    const inAuth = root === 'auth';
    const inPublic = root === 'public';
    if (!session && !inAuth && !inPublic) {
      router.replace('/public');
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
      <PostLoginRedirect />
      {children}
    </RoleProvider>
  );
}

function PostLoginRedirect() {
  const { session, loading } = useAuth();
  const { defaultHome, loading: roleLoading } = useRole();
  const segments = useSegments();
  const router = useRouter();

  useEffect(() => {
    if (loading || roleLoading || !session) return;
    const inAuth = segments[0] === 'auth';
    if (!inAuth) return;
    void consumePostAuthRoute(defaultHome).then((href) => {
      router.replace(href as never);
    });
  }, [session, loading, roleLoading, segments, router, defaultHome]);

  return null;
}

export default function RootLayout() {
  const [interLoaded] = useInterFonts({
    Inter_400Regular,
    Inter_500Medium,
    Inter_600SemiBold,
  });
  const [playfairLoaded] = usePlayfairFonts({
    PlayfairDisplay_400Regular,
    PlayfairDisplay_400Regular_Italic,
  });
  const [cormorantLoaded] = useCormorantFonts({
    Cormorant_400Regular,
    Cormorant_600SemiBold,
    Cormorant_700Bold,
  });
  const [libreLoaded] = useLibreFonts({
    LibreBaskerville_400Regular,
    LibreBaskerville_700Bold,
  });
  const [bebasLoaded] = useBebasFonts({ BebasNeue_400Regular });
  const [dancingLoaded] = useDancingFonts({
    DancingScript_400Regular,
    DancingScript_700Bold,
  });
  const [spaceLoaded] = useSpaceGroteskFonts({
    SpaceGrotesk_400Regular,
    SpaceGrotesk_600SemiBold,
    SpaceGrotesk_700Bold,
  });
  const fontsReady =
    interLoaded &&
    playfairLoaded &&
    cormorantLoaded &&
    libreLoaded &&
    bebasLoaded &&
    dancingLoaded &&
    spaceLoaded;

  useEffect(() => {
    if (fontsReady) {
      assertEnv();
      void SplashScreen.hideAsync();
    }
  }, [fontsReady]);

  if (!fontsReady) {
    return (
      <View style={styles.loader}>
        <LoadingState message="Chargement INVORA…" />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <QueryProvider>
        <AuthProvider>
          <ErrorBoundary>
          <AuthGate>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.background },
                animation: 'fade',
              }}
            >
              <Stack.Screen name="index" />
              <Stack.Screen name="public" />
              <Stack.Screen name="auth" />
              <Stack.Screen name="(tabs)" />
            </Stack>
          </AuthGate>
          </ErrorBoundary>
        </AuthProvider>
      </QueryProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: colors.background,
  },
});
