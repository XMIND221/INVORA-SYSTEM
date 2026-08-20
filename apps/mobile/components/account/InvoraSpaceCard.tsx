import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { PressableClean } from '@/components/PressableClean';
import type { InvoraSpaceState } from '@/hooks/useInvoraSpaces';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  space: InvoraSpaceState;
  onPress: () => void;
  loading?: boolean;
};

export function InvoraSpaceCard({ space, onPress, loading }: Props) {
  useTheme();
  const actionLabel = space.activated ? 'Ouvrir' : 'Activer';

  return (
    <View style={styles.card}>
      <View style={[styles.iconWrap, space.activated && styles.iconWrapActive]}>
        <InvoraIcon name={space.icon} size={22} color={colors.foreground} />
      </View>
      <View style={styles.body}>
        <View style={styles.titleRow}>
          <Text style={styles.title}>{space.title}</Text>
          {space.activated ? (
            <View style={styles.badge}>
              <Text style={styles.badgeText}>Actif</Text>
            </View>
          ) : null}
        </View>
        <Text style={styles.description}>{space.description}</Text>
      </View>
      <PressableClean
        style={[styles.btn, loading && styles.btnBusy]}
        onPress={onPress}
        disabled={loading}
        pressedOpacity={0.88}
      >
        {loading ? (
          <ActivityIndicator size="small" color={colors.background} />
        ) : (
          <Text style={styles.btnText}>{actionLabel}</Text>
        )}
      </PressableClean>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconWrapActive: {
    borderWidth: 1,
    borderColor: colors.foreground,
  },
  body: { flex: 1, minWidth: 0 },
  titleRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.xs, flexWrap: 'wrap' },
  title: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.foreground },
  badge: {
    backgroundColor: colors.foreground,
    borderRadius: radius.pill,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  badgeText: { fontFamily: fonts.sansMedium, fontSize: 9, color: colors.background, letterSpacing: 0.6 },
  description: { marginTop: 2, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  btn: {
    backgroundColor: colors.foreground,
    borderRadius: radius.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    minWidth: 72,
    alignItems: 'center',
  },
  btnBusy: { opacity: 0.7 },
  btnText: { fontFamily: fonts.sansSemiBold, fontSize: 12, color: colors.background },
}));
