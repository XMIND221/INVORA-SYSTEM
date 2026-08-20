import { StyleSheet, Text, View } from 'react-native';
import { InvoraIcon } from '@/components/ux/InvoraIcon';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function WalletOfflineBanner({ synced }: { synced: boolean }) {
  useTheme();
  return (
    <View style={styles.banner}>
      <InvoraIcon name="cloud-offline" size={18} color={colors.warning} />
      <Text style={styles.text}>
        {synced
          ? 'Disponible hors connexion — données synchronisées'
          : 'Hors connexion — aucune donnée locale'}
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.sm + 2,
    marginBottom: spacing.md,
  },
  text: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
}));
