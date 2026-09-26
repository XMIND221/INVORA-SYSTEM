import { Stack, Redirect, useRouter, useSegments } from 'expo-router';
import * as Linking from 'expo-linking';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react';
import { InteractionManager, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import {
  InvoraExperienceProvider,
  useInvoraExperience,
} from '@/contexts/InvoraExperienceContext';
import { RoleProvider, useRole } from '@/contexts/RoleContext';
import { QueryProvider } from '@/contexts/QueryProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { INVORA_OPENING_BG } from '@/lib/invora-opening';
import { LoadingState } from '@/components/states/LoadingState';
import { ToastProvider } from '@/components/ux/ToastProvider';
import { assertEnv } from '@/lib/env';
import { initSentryMobile } from '@/lib/sentry';
import { isUnauthenticatedRouteAllowed } from '@/lib/auth-gate';
import { consumePostAuthRoute, savePostAuthParams } from '@/lib/post-auth-route';
import { inviteEntryHref, parseInviteEntry } from '@/lib/invite-entry';
import { colors,
  createThemedStyles,
} from '@/constants/theme';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { useTheme } from '@/hooks/useTheme';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

/**
 * Une seule intro officielle <invora-splash> par cold start JS.
 * Ne pas la rejouer sur Fast Refresh : ça relançait le pack en boucle.
 */
let brandOpeningPlayedThisSession = false;

/** Ne pas bloquer l’ouverture : Manrope suffit pour peindre. Le reste charge après. */
const CRITICAL_FONT_TIMEOUT_MS = 900;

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

  if (!session) {
    const allowed = isUnauthenticatedRouteAllowed(segments as string[]);
    return (
      <>
        <IncomingLinkBridge />
        {allowed ? children : <Redirect href="/" />}
      </>
    );
  }

  return (
    <RoleProvider>
      <InvoraExperienceProvider>
        <IncomingLinkBridge />
        <PostLoginRedirect />
        {children}
      </InvoraExperienceProvider>
    </RoleProvider>
  );
}

let initialInviteUrlConsumed = false;

function IncomingLinkBridge() {
  const { session, loading } = useAuth();
  const { setExperience } = useInvoraExperience();
  const router = useRouter();
  const applying = useRef(false);

  const applyUrl = useCallback(
    async (url: string) => {
      const entry = parseInviteEntry(url);
      const href = inviteEntryHref(entry);
      if (!href) return;
      if (!session) {
        await savePostAuthParams({ redirect: href });
        router.replace(href as never);
        return;
      }
      if (applying.current) return;
      applying.current = true;
      try {
        if (entry.kind === 'visitor_venue') {
          await setExperience('visiteur', { navigate: false });
        }
        router.replace(href as never);
      } finally {
        applying.current = false;
      }
    },
    [session, router, setExperience],
  );

  useEffect(() => {
    if (loading) return;
    const sub = Linking.addEventListener('url', (event) => {
      void applyUrl(event.url);
    });
    if (!initialInviteUrlConsumed) {
      initialInviteUrlConsumed = true;
      void Linking.getInitialURL().then((url) => {
        if (url) void applyUrl(url);
      });
    }
    return () => sub.remove();
  }, [applyUrl, loading]);

  return null;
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
    let unsubscribe: (() => void) | undefined;
    const handle = InteractionManager.runAfterInteractions(() => {
      void import('@/lib/push-registration')
        .then(async (m) => {
          await m.registerForPushNotificationsAsync();
          unsubscribe = await m.subscribePushTapNavigation((href) => {
            router.push(href as never);
          });
        })
        .catch(() => undefined);
    });
    return () => {
      handle.cancel();
      unsubscribe?.();
    };
  }, [session?.user?.id, router]);

  return null;
}

/** iOS native stack sits above a sibling RN view — the intro must own its own window. */
function OpeningLayer({ children }: { children: ReactNode }) {
  if (Platform.OS === 'ios') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const screens = require('react-native-screens') as {
        FullWindowOverlay?: typeof View;
      };
      const Overlay = screens.FullWindowOverlay;
      if (Overlay) {
        return (
          <Overlay>
            <View style={styles.openingFill}>{children}</View>
          </Overlay>
        );
      }
    } catch {
      // web / missing native overlay
    }
  }
  return (
    <View style={styles.openingOverlay} pointerEvents="auto">
      {children}
    </View>
  );
}

export default function RootLayout() {
  const [fontsReady, setFontsReady] = useState(false);
  const [timedOut, setTimedOut] = useState(false);
  const [showBrandOpening, setShowBrandOpening] = useState(() => !brandOpeningPlayedThisSession);
  const [BrandOpening, setBrandOpening] = useState<typeof import('@/components/landing/InvoraBrandOpening').InvoraBrandOpening | null>(null);
  const firstPaintReady = fontsReady || timedOut;

  const onBrandOpeningFinished = useCallback(() => {
    brandOpeningPlayedThisSession = true;
    setShowBrandOpening(false);
  }, []);

  const onOpeningReady = useCallback(() => {
    void SplashScreen.hideAsync();
  }, []);

  useEffect(() => {
    const t = setTimeout(() => setTimedOut(true), CRITICAL_FONT_TIMEOUT_MS);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    let cancelled = false;
    const t = setTimeout(() => {
      void import('@/lib/load-invora-boot-fonts')
        .then((m) => m.loadCriticalBootFonts())
        .catch(() => undefined)
        .finally(() => {
          if (!cancelled) setFontsReady(true);
        });
      void import('@/components/landing/InvoraBrandOpening')
        .then((m) => {
          if (!cancelled) setBrandOpening(() => m.InvoraBrandOpening);
        })
        .catch(() => undefined);
    }, 48);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    if (!firstPaintReady) return;
    assertEnv();
    initSentryMobile(process.env.EXPO_PUBLIC_SENTRY_DSN);

    if (!showBrandOpening) {
      void SplashScreen.hideAsync();
    }

    const handle = InteractionManager.runAfterInteractions(() => {
      void import('@/lib/load-invora-boot-fonts')
        .then((m) => m.loadDeferredPackFonts())
        .catch(() => undefined);
    });
    return () => handle.cancel();
  }, [firstPaintReady, showBrandOpening]);

  if (!firstPaintReady && !showBrandOpening) {
    return <View style={styles.bootNight} />;
  }

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <View style={styles.rootShell}>
          {firstPaintReady ? <ThemedRoot /> : <View style={styles.bootNight} />}
          {showBrandOpening && BrandOpening ? (
            <OpeningLayer>
              <BrandOpening
                onFinished={onBrandOpeningFinished}
                onReady={onOpeningReady}
              />
            </OpeningLayer>
          ) : null}
        </View>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ThemedRoot() {
  const { resolvedScheme } = useTheme();

  return (
    <View style={styles.rootShell}>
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
    </View>
  );
}

const styles = createThemedStyles(() => ({
  rootShell: {
    flex: 1,
  },
  bootNight: {
    flex: 1,
    backgroundColor: INVORA_OPENING_BG,
  },
  openingOverlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 9999,
    elevation: 9999,
  },
  openingFill: {
    flex: 1,
    backgroundColor: INVORA_OPENING_BG,
  },
  loader: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: INVORA_OPENING_BG,
  },
}));
