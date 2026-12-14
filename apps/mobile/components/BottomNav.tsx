import { useEffect, useRef, type ReactNode } from 'react';
import { BlurView } from 'expo-blur';
import { LinearGradient } from 'expo-linear-gradient';
import type { BottomTabBarProps } from 'expo-router/tabs';
import { useRouter, useSegments } from 'expo-router';
import { Animated, Easing, Image, Platform, Text, View, type StyleProp, type ViewStyle } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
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
import { LeaveVenueSpacesButton } from '@/components/professional/LeaveVenueSpacesButton';
import { feedback } from '@/lib/feedback';
import { hapticSelection } from '@/lib/haptics';
import { VENUE_VISITOR_LATER } from '@/lib/invora-v1';
import { resolveRouteKey } from '@/lib/navigation-engine';
import { INVORA_BRAND } from '@/lib/invora-brand-assets';
import { TourTarget } from '@/lib/guided-tour-targets';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import {
  colors,
  fonts,
  radius,
  isLightCanvas,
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

/** iOS garde le flou. Android : un fond plein, le flou blanchit tout l'écran à l'appui. */
function DockSurface({
  tint,
  style,
  children,
}: {
  tint: 'dark' | 'light';
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}) {
  if (Platform.OS !== 'ios') {
    return <View style={style}>{children}</View>;
  }
  return (
    <BlurView intensity={72} tint={tint} style={style}>
      {children}
    </BlurView>
  );
}

function TabButton({
  active,
  label,
  icon,
  onPress,
  compact,
  darkMode,
}: {
  active: boolean;
  label: string;
  icon: InvoraIconName;
  onPress: () => void;
  compact?: boolean;
  darkMode?: boolean;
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
        color={active ? (darkMode ? '#CFC3FA' : colors.gold) : (darkMode ? '#9A968E' : colors.textMuted)}
        variant={active ? 'filled' : 'duotone'}
      />
      <Text
        style={[
          styles.label,
          darkMode && styles.labelDark,
          active && (darkMode ? styles.labelActiveDark : styles.labelActive),
          compact && styles.labelCompact,
        ]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </PressableClean>
  );
}

/** Sceau central — commutateur d’espace, légèrement animé et lumineux. */
function SpaceModeOrb({ darkMode }: { darkMode?: boolean }) {
  const { isDark } = useTheme();
  const { experience } = useInvoraExperience();
  const lock = useRef(false);
  const contentOpacity = useRef(new Animated.Value(1)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const mark = darkMode ? INVORA_BRAND.symbole : isDark ? INVORA_BRAND.symboleNoir : INVORA_BRAND.symbole;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, {
          toValue: 1,
          duration: 1900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(pulse, {
          toValue: 0,
          duration: 1900,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);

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

  const orbScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [1, 1.045],
  });
  const haloOpacity = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.25, 0.72],
  });
  const haloScale = pulse.interpolate({
    inputRange: [0, 1],
    outputRange: [0.98, 1.12],
  });

  function onToggle() {
    if (lock.current) return;
    lock.current = true;
    hapticSelection();
    feedback.info(VENUE_VISITOR_LATER, 4200);
    setTimeout(() => {
      lock.current = false;
    }, 500);
  }

  return (
    <TourTarget id="space-switch">
      <View style={styles.orbGlow}>
        <Animated.View
          pointerEvents="none"
          style={[
            styles.orbHalo,
            { opacity: haloOpacity, transform: [{ scale: haloScale }] },
          ]}
        />
        <Animated.View style={{ transform: [{ scale: orbScale }] }}>
          <PressableClean
            style={[styles.orb, darkMode && styles.orbDark]}
            onPress={onToggle}
            pressedOpacity={0.92}
            accessibilityRole="button"
            accessibilityLabel="Prochainement"
            accessibilityHint="Prochainement"
          >
            <Animated.View style={[styles.orbContent, { opacity: contentOpacity }]}>
              <Image
                source={mark}
                style={styles.orbLogo}
                accessibilityIgnoresInvertColors
              />
              <Text style={[styles.orbLabel, darkMode && styles.orbLabelDark]} numberOfLines={1}>
                Bientôt
              </Text>
            </Animated.View>
          </PressableClean>
        </Animated.View>
      </View>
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

export function BottomNav({ state }: BottomTabBarProps) {
  const { isDark } = useTheme();
  const { isVisitor } = useInvoraExperience();
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const segments = useSegments();
  const resolvedNav = useResolvedNavigation();
  const hideAppTabBar = useHideAppTabBar();
  const venueChrome = useVenueChromeRoute();
  const keyboardVisible = useKeyboardVisible();

  // Espace établissement : pas de barre du bas, on navigue par le tableau de bord et le retour.
  if (hideAppTabBar || keyboardVisible || venueChrome) {
    return null;
  }

  const darkChrome = isDark || isVisitor;
  const lipColors = darkChrome
    ? (['rgba(157,136,230,0.55)', 'rgba(157,136,230,0.08)', 'transparent'] as const)
    : (['rgba(107,88,145,0.62)', 'rgba(84,61,136,0.18)', 'transparent'] as const);

  const venueActive = venueChromeTabForRoute(resolveRouteKey(segments as string[]));

  function openVenueTab(id: VenueChromeTabId) {
    router.replace(VENUE_CHROME_ROUTES[id] as never);
  }

  if (venueChrome) {
    return (
      <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
        <View style={styles.dock}>
        <DockSurface tint={isDark ? 'dark' : 'light'} style={styles.blur}>
            <LinearGradient
              colors={lipColors}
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
        </DockSurface>
        </View>
      </View>
    );
  }

  const allowedIds = new Set(resolvedNav.tabs.map((t) => t.id));
  const visibleRoutes = state.routes.filter((r) => allowedIds.has(r.name));
  const compact = visibleRoutes.length >= 5;
  const grouped = visibleRoutes.length <= 3;
  const mid = Math.ceil(visibleRoutes.length / 2);
  const leftTabs = visibleRoutes.slice(0, mid);
  const rightTabs = visibleRoutes.slice(mid);

  function navigateTab(routeName: string) {
    const href = `/(tabs)/${routeName}` as never;
    const current = state.routes[state.index];
    if (current?.name === routeName) {
      router.replace(href);
      return;
    }
    router.navigate(href);
  }

  const renderTab = (route: (typeof visibleRoutes)[number]) => {
    const index = state.routes.findIndex((r) => r.key === route.key);
    const active = state.index === index;
    const tabDef = resolvedNav.tabs.find((t) => t.id === route.name);
    const icons = ICON_MAP[route.name] ?? ICON_MAP.accueil;
    return (
      <TourTarget key={route.key} id={`tab-${route.name}`} style={grouped ? styles.tabSlotTight : styles.tabSlot}>
        <TabButton
          active={active}
          label={tabDef?.label ?? route.name}
          icon={(tabDef?.icon as InvoraIconName | undefined) ?? (active ? icons.iconActive : icons.icon)}
          onPress={() => navigateTab(route.name)}
          compact={compact}
          darkMode={darkChrome}
        />
      </TourTarget>
    );
  };

  return (
    <View
      style={[
        styles.outer,
        !grouped && styles.outerWide,
        isVisitor && styles.outerVisitorDark,
        { paddingBottom: Math.max(insets.bottom, spacing.sm) },
      ]}
    >
      <View style={[styles.dock, isVisitor && styles.dockVisitorDark]}>
        <DockSurface tint={darkChrome ? 'dark' : 'light'} style={styles.blur}>
          <LinearGradient
            colors={lipColors}
            locations={[0, 0.12, 0.28]}
            style={styles.goldLip}
            pointerEvents="none"
          />
          <View
            style={[
              styles.inner,
              compact && styles.innerCompact,
              grouped ? styles.innerGrouped : styles.innerSpread,
              isVisitor && styles.innerVisitorDark,
            ]}
          >
            {leftTabs.map(renderTab)}
            <View style={grouped ? undefined : styles.orbSpread}>
              <SpaceModeOrb darkMode={darkChrome} />
            </View>
            {rightTabs.map(renderTab)}
          </View>
        </DockSurface>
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
  outerWide: {
    paddingHorizontal: spacing.xs,
  },
  outerVisitorDark: {
    backgroundColor: 'transparent',
  },
  dock: {
    borderRadius: radius.lg,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: isLightCanvas() ? colors.borderStrong : 'rgba(157,136,230,0.32)',
    backgroundColor: isLightCanvas() ? colors.surfaceElevated : 'rgba(11,14,19,0.55)',
  },
  dockVisitorDark: {
    borderColor: 'rgba(157,136,230,0.38)',
    backgroundColor: 'rgba(11,14,19,0.48)',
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
    backgroundColor: isLightCanvas() ? colors.glass : 'rgba(11,14,19,0.42)',
  },
  innerVisitorDark: {
    backgroundColor: 'rgba(11,14,19,0.34)',
  },
  labelDark: {
    color: '#9A968E',
  },
  labelActiveDark: {
    color: '#CFC3FA',
  },
  innerCompact: {
    height: 58,
    paddingHorizontal: 4,
  },
  innerGrouped: {
    justifyContent: 'center',
    gap: 2,
    paddingHorizontal: 10,
  },
  innerSpread: {
    justifyContent: 'space-evenly',
    gap: 10,
    paddingHorizontal: 8,
  },
  orbSpread: {
    marginHorizontal: 6,
  },
  tabSlotTight: {
    width: 76,
    flexGrow: 0,
    flexShrink: 0,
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
    lineHeight: 12,
    letterSpacing: 0.15,
    color: colors.textMuted,
    fontFamily: fonts.sansMedium,
  },
  labelCompact: {
    fontSize: 8,
    letterSpacing: 0.1,
  },
  labelActive: {
    color: colors.gold,
    fontFamily: fonts.sansSemiBold,
  },
  orbGlow: {
    flexShrink: 0,
    marginHorizontal: 2,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#CFC3FA',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  orbHalo: {
    position: 'absolute',
    width: 54,
    height: 54,
    borderRadius: 27,
    borderWidth: 1.5,
    borderColor: 'rgba(185,166,247,0.65)',
    backgroundColor: 'rgba(185,166,247,0.12)',
  },
  orb: {
    width: 52,
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surfaceInverse,
    borderWidth: 1,
    borderColor: 'rgba(185,166,247,0.42)',
  },
  orbDark: {
    backgroundColor: '#15191F',
    borderColor: 'rgba(185,166,247,0.62)',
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
    color: colors.textOnInverse,
  },
  orbLabelDark: {
    color: '#CFC3FA',
  },
  orbLogo: {
    width: 24,
    height: 24,
    resizeMode: 'contain',
  },
}));
