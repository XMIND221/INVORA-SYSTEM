import { Stack, Redirect, ThemeProvider as NavThemeProvider, DefaultTheme, useRouter, useSegments } from 'expo-router';
import * as Linking from 'expo-linking';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import { useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { Dimensions, Platform, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { AuthProvider, useAuth } from '@/contexts/AuthContext';
import {
  InvoraExperienceProvider,
  useInvoraExperience,
} from '@/contexts/InvoraExperienceContext';
import { RoleProvider, useRole } from '@/contexts/RoleContext';
import { InvoraWayfinderProvider } from '@/contexts/WayfinderContext';
import { QueryProvider } from '@/contexts/QueryProvider';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { INVORA_OPENING_BG } from '@/lib/invora-opening';
import { LoadingState } from '@/components/states/LoadingState';
import { ToastProvider } from '@/components/ux/ToastProvider';
import { assertEnv } from '@/lib/env';
import { runWhenIdle } from '@/lib/run-when-idle';
import { initSentryMobile } from '@/lib/sentry';
import { isUnauthenticatedRouteAllowed } from '@/lib/auth-gate';
import { consumePostAuthRoute, savePostAuthParams } from '@/lib/post-auth-route';
import { showEstablishmentSurfaces } from '@/lib/invora-v1';
import { inviteEntryHref, parseInviteEntry } from '@/lib/invite-entry';
import { colors,
  createThemedStyles,
} from '@/constants/theme';
import { ThemeProvider } from '@/contexts/ThemeContext';
import { useTheme } from '@/hooks/useTheme';
import InvoraBrandOpening, {
  BRAND_OPENING_VERSION,
  hasPlayedBrandOpening,
  markBrandOpeningPlayed,
} from '@/src/components/brand/InvoraBrandOpening';

SplashScreen.preventAutoHideAsync().catch(() => undefined);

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
        <InvoraWayfinderProvider>
          <IncomingLinkBridge />
          <PostLoginRedirect />
          {children}
        </InvoraWayfinderProvider>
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
      if (entry.kind === 'visitor_venue' && !showEstablishmentSurfaces()) return;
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
    if (loading || !session) return;
    // Inscription par email pas terminée (code confirmé, mot de passe pas encore créé) :
    // on revient toujours à cette étape, où que l'on soit dans l'app.
    if (session.user.user_metadata?.password_set === false) {
      if (!(segments[0] === 'auth' && segments[1] === 'create-password')) {
        router.replace('/auth/create-password' as never);
      }
      return;
    }
    if (roleLoading || !ready) return;
    const inAuth = segments[0] === 'auth';
    // L'écran « Mot de passe oublié » se connecte avant d'enregistrer le nouveau mot de passe :
    // il gère lui-même sa sortie.
    if (!inAuth || segments[1] === 'reset') return;
    const home = experience === 'visiteur' ? '/(tabs)/accueil' : '/(tabs)/accueil';
    void consumePostAuthRoute(home).then((href) => {
      router.replace(href as never);
    });
  }, [session, loading, roleLoading, ready, segments, router, experience]);

  // Push — après interactions, jamais bloquant splash/auth
  useEffect(() => {
    if (!session?.user?.id) return;
    let unsubscribe: (() => void) | undefined;
    const handle = runWhenIdle(() => {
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

function OpeningLayer({ children }: { children: ReactNode }) {
  if (Platform.OS === 'ios') {
    try {
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const screens = require('react-native-screens') as {
        FullWindowOverlay?: typeof View;
      };
      const Overlay = screens.FullWindowOverlay;
      if (Overlay) {
        const { width, height } = Dimensions.get('window');
        return (
          <Overlay>
            <View style={[styles.openingFill, { width, height }]}>{children}</View>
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
  const [showIntro, setShowIntro] = useState<boolean | null>(null);
  const firstPaintReady = fontsReady || timedOut;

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
    }, 48);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, []);

  useEffect(() => {
    hasPlayedBrandOpening().then((played) => setShowIntro(!played));
  }, [BRAND_OPENING_VERSION]);

  useEffect(() => {
    if (!firstPaintReady) return;
    assertEnv();
    initSentryMobile(process.env.EXPO_PUBLIC_SENTRY_DSN);

    if (showIntro === false) {
      void SplashScreen.hideAsync();
    }

    const handle = runWhenIdle(() => {
      void import('@/lib/load-invora-boot-fonts')
        .then((m) => m.loadDeferredPackFonts())
        .catch(() => undefined);
    });
    return () => handle.cancel();
  }, [firstPaintReady, showIntro]);

  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <ChromeRoot>
          {firstPaintReady ? <ThemedRoot /> : <View style={styles.bootNight} />}
          {showIntro && (
            <OpeningLayer>
              <StatusBar style="light" backgroundColor="transparent" translucent />
              <InvoraBrandOpening
                onReady={() => SplashScreen.hideAsync().catch(() => {})}
                onFinished={() => {
                  void markBrandOpeningPlayed();
                  setShowIntro(false);
                }}
              />
            </OpeningLayer>
          )}
        </ChromeRoot>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}

function ChromeRoot({ children }: { children: ReactNode }) {
  useTheme();
  const [viewport, setViewport] = useState(() => Dimensions.get('window'));

  useEffect(() => {
    const sub = Dimensions.addEventListener('change', ({ window }) => setViewport(window));
    return () => sub.remove();
  }, []);

  if (Platform.OS !== 'web') {
    return <View style={[styles.rootShell, { backgroundColor: colors.bgBase }]}>{children}</View>;
  }

  const width = Math.min(390, viewport.width);
  const height = Math.min(844, viewport.height);

  return (
    <View style={[styles.webStage, { minHeight: viewport.height }]}>
      <View style={[styles.phoneFrame, { width, height, backgroundColor: colors.bgBase }]}>
        {children}
      </View>
    </View>
  );
}

function ThemedRoot() {
  const { resolvedScheme } = useTheme();
  // Le navigateur natif part sur un fond blanc (thème par défaut). Sur le téléphone,
  // le fondu d'un écran laisse voir ce blanc à chaque appui.
  const navTheme = useMemo(
    () => ({
      ...DefaultTheme,
      dark: resolvedScheme === 'dark',
      colors: {
        ...DefaultTheme.colors,
        background: colors.bgBase,
        card: colors.bgBase,
        text: colors.text,
        border: colors.border,
        primary: colors.accent,
        notification: colors.error,
      },
    }),
    [resolvedScheme],
  );

  return (
    <View style={[styles.rootShell, { backgroundColor: colors.bgBase }]}>
      <StatusBar style={resolvedScheme === 'dark' ? 'light' : 'dark'} />
      <NavThemeProvider value={navTheme}>
      <QueryProvider>
        <AuthProvider>
          <ErrorBoundary>
          <ToastProvider>
          <AuthGate>
            <Stack
              screenOptions={{
                headerShown: false,
                contentStyle: { backgroundColor: colors.bgBase },
                animation: Platform.OS === 'web' ? 'fade' : 'none',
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
      </NavThemeProvider>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  rootShell: {
    flex: 1,
  },
  webStage: {
    flex: 1,
    width: '100%',
    height: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#0B0E13',
  },
  phoneFrame: {
    overflow: 'hidden',
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(157,136,230,0.22)',
  },
  bootNight: {
    flex: 1,
    backgroundColor: INVORA_OPENING_BG,
  },
  openingOverlay: {
    ...StyleSheet.absoluteFill,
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
