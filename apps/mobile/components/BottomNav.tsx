import { Ionicons } from '@expo/vector-icons';
import { BlurView } from 'expo-blur';
import type { BottomTabBarProps } from '@react-navigation/bottom-tabs';
import { Platform, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { PressableClean } from '@/components/PressableClean';
import { useCreateExperience } from '@/hooks/useCreateExperience';
import { useResolvedNavigation } from '@/hooks/useResolvedNavigation';
import { colors, fonts, radius, shadows, spacing } from '@/constants/theme';

type TabIcon = keyof typeof Ionicons.glyphMap;

const ICON_MAP: Record<string, { icon: TabIcon; iconActive: TabIcon }> = {
  accueil: { icon: 'home-outline', iconActive: 'home' },
  evenements: { icon: 'grid-outline', iconActive: 'grid' },
  wallet: { icon: 'ticket-outline', iconActive: 'ticket' },
  compte: { icon: 'person-outline', iconActive: 'person' },
};

function TabButton({
  active,
  label,
  icon,
  iconActive,
  onPress,
}: {
  active: boolean;
  label: string;
  icon: TabIcon;
  iconActive: TabIcon;
  onPress: () => void;
}) {
  return (
    <PressableClean
      style={styles.tab}
      onPress={onPress}
      pressedOpacity={0.7}
      accessibilityRole="button"
      accessibilityState={{ selected: active }}
    >
      <Ionicons
        name={active ? iconActive : icon}
        size={18}
        color={active ? colors.foreground : colors.mutedForeground}
      />
      <Text style={[styles.label, active && styles.labelActive]} numberOfLines={1}>
        {label}
      </Text>
    </PressableClean>
  );
}

export function BottomNav({ state, navigation }: BottomTabBarProps) {
  const insets = useSafeAreaInsets();
  const resolvedNav = useResolvedNavigation();
  const { goToCreate, creating } = useCreateExperience();
  const allowedIds = new Set(resolvedNav.tabs.map((t) => t.id));
  const visibleRoutes = state.routes.filter((r) => allowedIds.has(r.name));
  const leftTabs = visibleRoutes.slice(0, 2);
  const rightTabs = visibleRoutes.slice(2);

  function navigateTab(routeName: string) {
    if (routeName === 'evenements') {
      navigation.navigate(routeName, { screen: 'index' } as never);
    } else {
      navigation.navigate(routeName);
    }
  }

  return (
    <View style={[styles.outer, { paddingBottom: Math.max(insets.bottom, spacing.sm) }]}>
      <BlurView
        intensity={Platform.OS === 'ios' ? 80 : 56}
        tint="dark"
        style={styles.blur}
        experimentalBlurMethod={Platform.OS === 'android' ? 'dimezisBlurView' : undefined}
      >
        <View style={styles.inner}>
          {leftTabs.map((route) => {
            const index = state.routes.findIndex((r) => r.key === route.key);
            const active = state.index === index;
            const tabDef = resolvedNav.tabs.find((t) => t.id === route.name);
            const icons = ICON_MAP[route.name] ?? ICON_MAP.accueil;
            return (
              <TabButton
                key={route.key}
                active={active}
                label={tabDef?.label ?? route.name}
                icon={icons.icon}
                iconActive={icons.iconActive}
                onPress={() => navigateTab(route.name)}
              />
            );
          })}

          <PressableClean
            style={styles.fab}
            onPress={() => void goToCreate()}
            disabled={creating}
            accessibilityLabel="Créer une Mother Card"
          >
            <Ionicons name="add" size={22} color={colors.primaryForeground} />
          </PressableClean>

          {rightTabs.map((route) => {
            const index = state.routes.findIndex((r) => r.key === route.key);
            const active = state.index === index;
            const tabDef = resolvedNav.tabs.find((t) => t.id === route.name);
            const icons = ICON_MAP[route.name] ?? ICON_MAP.wallet;
            return (
              <TabButton
                key={route.key}
                active={active}
                label={tabDef?.label ?? route.name}
                icon={icons.icon}
                iconActive={icons.iconActive}
                onPress={() => navigateTab(route.name)}
              />
            );
          })}
        </View>
      </BlurView>
    </View>
  );
}

const styles = StyleSheet.create({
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
    borderColor: colors.borderStrong,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    height: 64,
    paddingHorizontal: spacing.xs,
    backgroundColor: colors.glass,
  },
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
  label: {
    fontSize: 10,
    letterSpacing: 0.4,
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
  },
  labelActive: {
    color: colors.foreground,
  },
  fab: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: colors.foreground,
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: spacing.xs,
    marginTop: -20,
    shadowColor: '#fff',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
});
