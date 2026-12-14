import { ScrollView, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import { hapticSelection } from '@/lib/haptics';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export type AdminConsoleTab<T extends string = string> = {
  id: T;
  label: string;
  /** Éléments à traiter : pastille dorée quand > 0. */
  badge?: number | null;
};

type Props<T extends string> = {
  tabs: AdminConsoleTab<T>[];
  value: T;
  onChange: (id: T) => void;
  tone?: 'primary' | 'secondary';
  wrap?: boolean;
};

/** Onglets console — rail horizontal, un seul bureau à la fois. */
export function AdminConsoleTabs<T extends string>({
  tabs,
  value,
  onChange,
  tone = 'primary',
  wrap = false,
}: Props<T>) {
  useTheme();
  const primary = tone === 'primary';

  const chips = tabs.map((tab) => {
    const active = tab.id === value;
    return (
      <PressableClean
        key={tab.id}
        style={[
          primary ? styles.primary : styles.secondary,
          active && (primary ? styles.primaryOn : styles.secondaryOn),
        ]}
        onPress={() => {
          if (tab.id === value) return;
          hapticSelection();
          onChange(tab.id);
        }}
        pressedOpacity={0.88}
        accessibilityRole="tab"
        accessibilityState={{ selected: active }}
        accessibilityLabel={tab.badge ? `${tab.label}, ${tab.badge} à traiter` : tab.label}
      >
        <Text
          style={[
            primary ? styles.primaryLabel : styles.secondaryLabel,
            active && (primary ? styles.primaryLabelOn : styles.secondaryLabelOn),
          ]}
        >
          {tab.label}
        </Text>
        {tab.badge ? (
          <View style={styles.badge}>
            <Text style={styles.badgeText}>{tab.badge > 99 ? '99+' : tab.badge}</Text>
          </View>
        ) : null}
        {primary && active ? <View style={styles.gold} /> : null}
      </PressableClean>
    );
  });

  if (wrap) {
    return <View style={styles.wrap}>{chips}</View>;
  }

  return (
    <ScrollView
      horizontal
      nestedScrollEnabled
      keyboardShouldPersistTaps="handled"
      showsHorizontalScrollIndicator={false}
      contentContainerStyle={styles.row}
      style={styles.scroller}
    >
      {chips}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  scroller: { flexGrow: 0, flexShrink: 0, minHeight: 40 },
  wrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 4,
    paddingRight: spacing.sm,
    minHeight: 40,
  },
  badge: {
    minWidth: 18,
    height: 18,
    paddingHorizontal: 5,
    borderRadius: 9,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.gold,
  },
  badgeText: { fontFamily: fonts.sansBold, fontSize: 10, color: colors.background },
  primary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    position: 'relative',
    paddingHorizontal: 12,
    paddingTop: 8,
    paddingBottom: 10,
  },
  primaryOn: {},
  gold: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 0,
    height: 2,
    borderRadius: 1,
    backgroundColor: colors.accentText,
  },
  primaryLabel: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    letterSpacing: 0.2,
    color: colors.textMuted,
  },
  primaryLabelOn: {
    color: colors.textPrimary,
  },
  secondary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.borderStrong,
    backgroundColor: colors.surface,
  },
  secondaryOn: {
    borderColor: 'rgba(157,136,230,0.55)',
    backgroundColor: colors.surfaceElevated,
  },
  secondaryLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  secondaryLabelOn: {
    color: colors.accentText,
    fontFamily: fonts.sansSemiBold,
  },
}));
