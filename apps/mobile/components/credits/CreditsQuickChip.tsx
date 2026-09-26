import { Link } from 'expo-router';
import { ActivityIndicator, Pressable, Text, View } from 'react-native';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { useInvoraCredits } from '@/hooks/useInvoraCredits';
import { formatCredits, getCreditUsageStats } from '@/lib/invora-credits';

type Props = {
  /** Affiche « Recharger » au lieu du solde (solde bas). */
  preferCtaWhenLow?: boolean;
};

/**
 * Raccourci solde → Profil / Crédits.
 * Destiné à l’espace organisateur (header Accueil, etc.).
 */
export function CreditsQuickChip({ preferCtaWhenLow = true }: Props) {
  useTheme();
  const { balance, isLoading } = useInvoraCredits();
  const health = getCreditUsageStats(balance).health;
  const low = health === 'empty' || health === 'low';

  const label =
    isLoading
      ? null
      : preferCtaWhenLow && low
        ? 'Recharger'
        : formatCredits(balance.remaining);

  return (
    <Link href="/(tabs)/compte/credits" asChild>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={
          isLoading
            ? 'Ouvrir les crédits'
            : `Crédits : ${formatCredits(balance.remaining)}. Ouvrir le portefeuille.`
        }
        style={({ pressed }) => [styles.chip, low && styles.chipLow, pressed && styles.pressed]}
      >
        {isLoading ? (
          <ActivityIndicator size="small" color={colors.foreground} />
        ) : (
          <View style={styles.inner}>
            <Text style={[styles.value, low && styles.valueLow]} numberOfLines={1}>
              {label}
            </Text>
            {!low ? <Text style={styles.unit}>cr</Text> : null}
          </View>
        )}
      </Pressable>
    </Link>
  );
}

const styles = createThemedStyles(() => ({
  chip: {
    alignSelf: 'stretch',
    minWidth: 44,
    height: 32,
    paddingHorizontal: 10,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.surface,
  },
  chipLow: {
    borderColor: colors.warning,
    backgroundColor: colors.warningSubtle,
  },
  pressed: {
    opacity: 0.78,
  },
  inner: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 3,
  },
  value: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
  },
  valueLow: {
    color: colors.warning,
    fontSize: 11,
    letterSpacing: 0.4,
    textTransform: 'uppercase',
  },
  unit: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
}));
