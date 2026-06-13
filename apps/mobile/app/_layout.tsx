import {
  Inter_400Regular,
  Inter_500Medium,
  Inter_600SemiBold,
  useFonts as useInterFonts,
} from '@expo-google-fonts/inter';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_400Regular_Italic,
  useFonts as usePlayfairFonts,
} from '@expo-google-fonts/playfair-display';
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
  const fontsReady = interLoaded && playfairLoaded;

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
