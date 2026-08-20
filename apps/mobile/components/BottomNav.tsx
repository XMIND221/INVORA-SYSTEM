import { useEffect, useRef } from 'react';
import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Animated, Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { useCreateFlowRoute } from '@/hooks/useCreateFlowRoute';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import { TourTarget } from '@/lib/guided-tour-targets';
import type { InvoraIconName } from '@/lib/invora-icon-registry';
import { animation, colors, fonts, radius, shadows, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const ICON_MAP: Record<string, { icon: InvoraIconName; iconActive: InvoraIconName }> = {
  accueil: { icon: 'home', iconActive: 'home' },
  explorer: { icon: 'compass', iconActive: 'compass' },
  evenements: { icon: 'mother-cards', iconActive: 'mother-cards' },
  invitations: { icon: 'mail', iconActive: 'mail' },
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
  const scale = useRef(new Animated.Value(active ? animation.tabScale : 1)).current;

  useEffect(() => {
    Animated.spring(scale, {
      toValue: active ? animation.tabScale : 1,
      useNativeDriver: true,
      damping: 16,
      stiffness: 220,
    }).start();
  }, [active, scale]);

  return (
    <PressableClean
      style={[styles.tab, active && styles.tabActive, compact && styles.tabCompact]}
      onPress={onPress}
      pressedOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Animated.View style={{ transform: [{ scale }] }}>
        <InvoraIcon
          name={icon}
          size={compact ? 16 : 18}
          color={active ? colors.accent : colors.textMuted}
          variant={active ? 'filled' : 'duotone'}
        />
      </Animated.View>
      <Text
        style={[styles.label, active && styles.labelActive, compact && styles.labelCompact]}
        numberOfLines={1}
      >
        {label}
      </Text>
    </PressableClean>
  );
}

export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const { isDark } = useTheme();
  const insets = useSafeAreaInsets();
  const resolvedNav = useResolvedNavigation();
  const { goToCreate, creating } = useCreateExperience();
  const inCreateFlow = useCreateFlowRoute();
  const { isOrganizer } = useInvoraExperience();

  if (inCreateFlow) {
    return null;
  }

  const allowedIds = new Set(resolvedNav.tabs.map((t) => t.id));
  const visibleRoutes = state.routes.filter((r) => allowedIds.has(r.name));
  /** FAB création — réservé à l'Espace Organisateur. */
  const showFab = isOrganizer && visibleRoutes.length <= 4;
  const compact = visibleRoutes.length >= 5;
  const leftTabs = showFab ? visibleRoutes.slice(0, 2) : visibleRoutes.slice(0, 2);
  const rightTabs = showFab ? visibleRoutes.slice(2) : visibleRoutes.slice(2);

  function navigateTab(routeName: string) {
    if (routeName === 'evenements') {
      navigation.navigate(routeName, { screen: 'index' } as never);
    } else {
      navigation.navigate(routeName);
    }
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
          icon={active ? icons.iconActive : icons.icon}
          onPress={() => navigateTab(route.name)}
          compact={compact}
        />
      </TourTarget>
    );
  };

  return (
    <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <BlurView
        intensity={Platform.OS === 'ios' ? 80 : 56}
        tint={isDark ? 'dark' : 'light'}
        style={styles.blur}
        experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
      >
        <View style={[styles.inner, compact && styles.innerCompact]}>
          {showFab ? (
            <>
              {leftTabs.map(renderTab)}
              <PressableClean
                style={styles.fab}
                onPress={() => void goToCreate()}
                disabled={creating}
                accessibilityLabel="Créer un événement"
              >
                <InvoraIcon name="create-fab" size={22} color={colors.textOnAccent} variant="filled" />
              </PressableClean>
              {rightTabs.map(renderTab)}
            </>
          ) : (
            visibleRoutes.map(renderTab)
          )}
        </View>
      </BlurView>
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
  blur: {
    borderRadius: radius.pill,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: colors.glassBorder,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.glass,
  },
  innerCompact: {
    height: 58,
    paddingHorizontal: 2,
  },
  tabSlot: { flex: 1, minWidth: 0 },
  tab: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 2,
    minWidth: 0,
    paddingHorizontal: 2,
    height: 44,
    borderRadius: radius.pill,
  },
  tabCompact: {
    height: 40,
    paddingHorizontal: 0,
  },
  tabActive: {
    backgroundColor: colors.accentSubtle,
    borderTopLeftRadius: radius.arch.topLeft,
    borderTopRightRadius: radius.arch.topRight,
    borderBottomLeftRadius: radius.arch.bottomLeft,
    borderBottomRightRadius: radius.arch.bottomRight,
  },
  label: {
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.textMuted,
    fontFamily: fonts.sansMedium,
  },
  labelCompact: {
    fontSize: 9,
    letterSpacing: 0.2,
  },
  labelActive: {
    color: colors.accentText,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.xs,
    marginTop: -20,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.4,
    shadowRadius: 16,
    elevation: 10,
  },
}));
