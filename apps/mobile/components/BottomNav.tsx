import { useEffect, useRef, useState } from 'react';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useRouter, useSegments } from 'expo-router';
import { Animated, Easing, Image, Platform, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { INVORA_CHROMA, invoraChromaAt } from '@/components/ux/InvoraBrandMark';
import { useAuth } from '@/contexts/AuthContext';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { useHideAppTabBar } from '@/hooks/useCreateFlowRoute';
import { useKeyboardVisible } from '@/hooks/useKeyboardVisible';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import {
  useVenueChromeRoute,
  venueChromeTabForRoute,
  VENUE_CHROME_ROUTES,
  type VenueChromeTabId,
} from '@/hooks/useVenueChromeRoute';
import {
  useEventHubChromeEventId,
  useEventHubChromeRoute,
  useEventHubChromeSegment,
} from '@/hooks/useEventHubChromeRoute';
import {
  EVENT_HUB_CHROME_TABS,
  eventHubChromeHref,
  eventHubChromeTabForSegment,
  type EventHubChromeTabId,
} from '@/lib/event-hub-chrome';
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';
import { hapticSelection } from '@/lib/haptics';
import { resolveRouteKey } from '@/lib/navigation-engine';
import { INVORA_BRAND, INVORA_BRAND_COLORS } from '@/lib/invora-brand-assets';
import { TourTarget } from '@/lib/guided-tour-targets';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import {
  colors,
  fonts,
  palettes,
  radius,
  shadows,
  spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ICON_MAP: Record<string, { icon: InvoraIconName; iconActive: InvoraIconName }> = {
  accueil: { icon: 'home', iconActive: 'home' },
  explorer: { icon: 'compass', iconActive: 'compass' },
  evenements: { icon: 'mother-cards', iconActive: 'mother-cards' },
  invitations: { icon: 'acces', iconActive: 'acces' },
  statistiques: { icon: 'stats', iconActive: 'stats' },
  wallet: { icon: 'acces', iconActive: 'acces' },
  compte: { icon: 'compte', iconActive: 'compte' },
};

function TabButton({
  active,
  label,
  icon,
  onPress,
  compact,
}: {
  active: boolean;
  label: string;
  icon: InvoraIconName;
  onPress: () => void;
  compact?: boolean;
}) {
  const mark = useRef(new Animated.Value(active ? 1 : 0)).current;

  useEffect(() => {
    Animated.timing(mark, {
      toValue: active ? 1 : 0,
      duration: 180,
      easing: Easing.out(Easing.quad),
      useNativeDriver: true,
    }).start();
  }, [active, mark]);

  return (
    <PressableClean
      style={[styles.tab, compact && styles.tabCompact]}
      onPress={() => {
        hapticSelection();
        onPress();
      }}
      pressedOpacity={0.82}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Animated.View
        pointerEvents="none"
        style={[
          styles.tabMark,
          {
            opacity: mark,
            transform: [
              {
                scaleX: mark.interpolate({ inputRange: [0, 1], outputRange: [0.4, 1] }),
              },
            ],
          },
        ]}
      />
      <InvoraIcon
        name={icon}
        size={compact ? 17 : 19}
        color={active ? palettes.dark.gold : palettes.dark.textMuted}
        variant={active ? 'filled' : 'duotone'}
      />
      <Text
        style={[styles.label, active && styles.labelActive, compact && styles.labelCompact]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </PressableClean>
  );
}

/** Sceau central — commutateur d’espace, chrome instrument. */
function SpaceModeOrb() {
  const { session } = useAuth();
  const { experience, setExperience } = useInvoraExperience();
  const [sealTint, setSealTint] = useState<string>(INVORA_CHROMA[0]);
  const lock = useRef(false);
  const chromaAnim = useRef(new Animated.Value(0)).current;
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const glow = useRef(new Animated.Value(0.35)).current;

  useEffect(() => {
    let lastTint = 0;
    const listener = chromaAnim.addListener(({ value }) => {
      const now = Date.now();
      if (now - lastTint < 280) return;
      lastTint = now;
      setSealTint(invoraChromaAt(value));
    });
    const chromaLoop = Animated.loop(
      Animated.timing(chromaAnim, {
        toValue: 1,
        duration: 7500,
        easing: Easing.inOut(Easing.sin),
        useNativeDriver: false,
      }),
    );
    const glowLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(glow, {
          toValue: 0.55,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
        Animated.timing(glow, {
          toValue: 0.28,
          duration: 2200,
          easing: Easing.inOut(Easing.quad),
          useNativeDriver: false,
        }),
      ]),
    );
    chromaLoop.start();
    glowLoop.start();
    return () => {
      chromaLoop.stop();
      glowLoop.stop();
      chromaAnim.removeListener(listener);
    };
  }, [chromaAnim, glow]);

  useEffect(() => {
    Animated.sequence([
      Animated.timing(contentOpacity, {
        toValue: 0.55,
        duration: 70,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
      Animated.timing(contentOpacity, {
        toValue: 1,
        duration: 140,
        easing: Easing.out(Easing.quad),
        useNativeDriver: true,
      }),
    ]).start();
  }, [contentOpacity, experience]);

  const isOrganizer = experience === 'organisateur';
  const modeLabel = isOrganizer ? 'Organisateur' : 'Visiteur';
  const modeShort = isOrganizer ? 'ORG' : 'VIS';
  const next = isOrganizer ? 'visiteur' : 'organisateur';

  function onToggle() {
    if (!session || lock.current) return;
    lock.current = true;
    hapticSelection();
    void setExperience(next).finally(() => {
      setTimeout(() => {
        lock.current = false;
      }, 220);
    });
  }

  return (
    <TourTarget id="space-switch">
      <Animated.View
        style={[
          styles.orbGlow,
          {
            shadowOpacity: glow,
            borderColor: sealTint,
          },
        ]}
      >
        <PressableClean
          style={styles.orb}
          onPress={onToggle}
          pressedOpacity={0.92}
          accessibilityRole="button"
          accessibilityState={{ disabled: !session }}
          accessibilityLabel={`Mode ${modeLabel}`}
          accessibilityHint={
            session
              ? `Passer en ${next === 'visiteur' ? 'Visiteur' : 'Organisateur'}`
              : 'Connectez-vous pour changer d’espace'
          }
        >
          <Animated.View style={[styles.orbContent, { opacity: contentOpacity }]}>
            <Image
              source={INVORA_BRAND.symboleNoir}
              style={[styles.orbLogo, { tintColor: sealTint }]}
              accessibilityIgnoresInvertColors
            />
            <Text style={[styles.orbLabel, { color: sealTint }]} numberOfLines={1}>
              {modeShort}
            </Text>
          </Animated.View>
        </PressableClean>
      </Animated.View>
    </TourTarget>
  );
}

const VENUE_CHROME_TABS: { id: VenueChromeTabId; label: string; icon: InvoraIconName }[] = [
  { id: 'accueil', label: 'Accueil', icon: 'home' },
  { id: 'acces', label: 'Accès', icon: 'ticket' },
  { id: 'vitrine', label: 'Vitrine', icon: 'image' },
  { id: 'scanner', label: 'Scanner', icon: 'scan' },
  { id: 'profil', label: 'Profil', icon: 'compte' },
];

export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const segments = useSegments();
  const resolvedNav = useResolvedNavigation();
  const hideAppTabBar = useHideAppTabBar();
  const venueChrome = useVenueChromeRoute();
  const eventHubChrome = useEventHubChromeRoute();
  const eventHubEventId = useEventHubChromeEventId();
  const eventHubSegment = useEventHubChromeSegment();
  const keyboardVisible = useKeyboardVisible();

  if (hideAppTabBar || keyboardVisible) {
    return null;
  }

  const venueActive = venueChromeTabForRoute(resolveRouteKey(segments as string[]));

  function openVenueTab(id: VenueChromeTabId) {
    router.replace(VENUE_CHROME_ROUTES[id] as never);
  }

  function openEventHubTab(id: EventHubChromeTabId) {
    if (!eventHubEventId) return;
    router.replace(eventHubChromeHref(eventHubEventId, id) as never);
  }

  if (venueChrome) {
    return (
      <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        <View style={styles.dock}>
          <BlurView
            intensity={Platform.OS === 'ios' ? 72 : 48}
            tint={isDark ? 'dark' : 'light'}
            style={styles.blur}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          >
            <LinearGradient
              colors={['rgba(212,175,55,0.55)', 'rgba(212,175,55,0.08)', 'transparent']}
              locations={[0, 0.12, 0.28]}
              style={styles.goldLip}
              pointerEvents="none"
            />
            <View style={[styles.inner, styles.innerCompact, styles.venueInner]} pointerEvents="box-none">
              <LeaveVenueSpacesButton placement="dock" />
              {VENUE_CHROME_TABS.map((tab) => (
                <TabButton
                  key={tab.id}
                  active={venueActive === tab.id}
                  label={tab.label}
                  icon={tab.icon}
                  onPress={() => openVenueTab(tab.id)}
                  compact
                />
              ))}
            </View>
          </BlurView>
        </View>
      </View>
    );
  }

  if (eventHubChrome && eventHubEventId) {
    const hubActive = eventHubChromeTabForSegment(eventHubSegment);
    return (
      <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        <View style={styles.dock}>
          <BlurView
            intensity={Platform.OS === 'ios' ? 72 : 48}
            tint={isDark ? 'dark' : 'light'}
            style={styles.blur}
            experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
          >
            <LinearGradient
              colors={['rgba(212,175,55,0.55)', 'rgba(212,175,55,0.08)', 'transparent']}
              locations={[0, 0.12, 0.28]}
              style={styles.goldLip}
              pointerEvents="none"
            />
            <View style={[styles.inner, styles.innerCompact, styles.venueInner]} pointerEvents="box-none">
              {EVENT_HUB_CHROME_TABS.map((tab) => (
                <TabButton
                  key={tab.id}
                  active={hubActive === tab.id}
                  label={tab.label}
                  icon={tab.icon}
                  onPress={() => openEventHubTab(tab.id)}
                  compact
                />
              ))}
            </View>
          </BlurView>
        </View>
      </View>
    );
  }

  const allowedIds = new Set(resolvedNav.tabs.map((t) => t.id));
  const visibleRoutes = state.routes.filter((r) => allowedIds.has(r.name));
  const compact = visibleRoutes.length >= 5;
  const mid = Math.ceil(visibleRoutes.length / 2);
  const leftTabs = visibleRoutes.slice(0, mid);
  const rightTabs = visibleRoutes.slice(mid);

  function navigateTab(routeName: string) {
    const current = state.routes[state.index];
    if (current?.name === routeName) {
      navigation.navigate(routeName, { screen: 'index' } as never);
      return;
    }
    navigation.navigate(routeName);
  }

  const renderTab = (route: (typeof visibleRoutes)[number]) => {
    const index = state.routes.findIndex((r) => r.key === route.key);
    const active = state.index === index;
    const tabDef = resolvedNav.tabs.find((t) => t.id === route.name);
    const icons = ICON_MAP[route.name] ?? ICON_MAP.accueil;
    return (
      <TourTarget key={route.key} id={`tab-${route.name}`} style={styles.tabSlot}>
        <TabButton
          active={active}
          label={tabDef?.label ?? route.name}
          icon={(tabDef?.icon as InvoraIconName | undefined) ?? (active ? icons.iconActive : icons.icon)}
          onPress={() => navigateTab(route.name)}
          compact={compact}
        />
      </TourTarget>
    );
  };

  return (
    <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <View style={styles.dock}>
        <BlurView
          intensity={Platform.OS === 'ios' ? 72 : 48}
          tint={isDark ? 'dark' : 'light'}
          style={styles.blur}
          experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
        >
          <LinearGradient
            colors={['rgba(212,175,55,0.55)', 'rgba(212,175,55,0.08)', 'transparent']}
            locations={[0, 0.12, 0.28]}
            style={styles.goldLip}
            pointerEvents="none"
          />
          <View style={[styles.inner, compact && styles.innerCompact]}>
            {leftTabs.map(renderTab)}
            <SpaceModeOrb />
            {rightTabs.map(renderTab)}
          </View>
        </BlurView>
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  outer: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: spacing.md,
    paddingTop: spacing.sm,
    ...shadows.nav,
  },
  dock: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.32)',
    backgroundColor: 'rgba(11,14,19,0.55)',
  },
  blur: {
    borderRadius: radius.lg,
    overflow: 'hidden',
  },
  goldLip: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: 12,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    paddingHorizontal: 6,
    backgroundColor: 'rgba(11,14,19,0.42)',
  },
  innerCompact: {
    height: 58,
    paddingHorizontal: 4,
  },
  venueInner: {
    overflow: 'hidden',
  },
  tabSlot: { flex: 1, minWidth: 0 },
  tab: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 3,
    minWidth: 0,
    paddingHorizontal: 1,
    paddingTop: 6,
    height: 52,
  },
  tabCompact: {
    height: 48,
    paddingTop: 6,
    paddingHorizontal: 0,
  },
  tabMark: {
    position: 'absolute',
    top: 4,
    width: 14,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.gold,
  },
  label: {
    fontSize: 9,
    letterSpacing: 0.15,
    color: palettes.dark.textMuted,
    fontFamily: fonts.sansMedium,
  },
  labelCompact: {
    fontSize: 8,
    letterSpacing: 0.1,
  },
  labelActive: {
    color: palettes.dark.gold,
    fontFamily: fonts.sansSemiBold,
  },
  orbGlow: {
    flexShrink: 0,
    marginHorizontal: 2,
    borderRadius: 24,
    borderWidth: 1,
    padding: 1,
    shadowColor: INVORA_BRAND_COLORS.gold,
    shadowOffset: { width: 0, height: 0 },
    shadowRadius: 8,
    elevation: 6,
  },
  orb: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceElevated,
    borderWidth: 1,
    borderColor: 'rgba(212,175,55,0.42)',
  },
  orbContent: {
    alignItems: 'center',
    justifyContent: 'center',
    gap: 0,
  },
  orbLabel: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 7,
    letterSpacing: 1.1,
    textAlign: 'center',
  },
  orbLogo: {
    width: 22,
    height: 22,
    resizeMode: 'contain',
  },
}));
