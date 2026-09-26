import { Text, View } from 'react-native';
import { CreditUsageBar } from '@/components/credits/CreditUsageBar';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  creditHealthMessage,
  formatCredits,
  getCreditUsageStats,
  type InvoraCreditBalance,
} from '@/lib/invora-credits';

type Props = {
  balance: InvoraCreditBalance;
  loading?: boolean;
};

/** Solde portefeuille — lecture pro, métriques complètes. */
export function CreditWalletHero({ balance, loading }: Props) {
  useTheme();
  const stats = getCreditUsageStats(balance);
  const healthMsg = creditHealthMessage(stats.health);

  if (loading) {
    return <View style={[styles.root, styles.skeleton]} />;
  }

  return (
    <View style={styles.root}>
      <Text style={styles.eyebrow}>Portefeuille crédits</Text>
      <Text style={styles.label}>Disponible</Text>
      <View style={styles.balanceRow}>
        <Text style={styles.balance}>{formatCredits(balance.remaining)}</Text>
        <Text style={styles.unit}>crédits</Text>
      </View>

      <CreditUsageBar
        usedPct={stats.usedPct}
        health={stats.health}
        used={balance.used}
        remaining={balance.remaining}
      />

      <View style={styles.metrics}>
        {[
          { label: 'Achetés', value: balance.purchased },
          { label: 'Réservés', value: balance.reserved },
          { label: 'Consommés', value: balance.used },
          { label: 'Dispo', value: balance.remaining },
        ].map((m) => (
          <View key={m.label} style={styles.metric}>
            <Text style={styles.metricValue}>{formatCredits(m.value)}</Text>
            <Text style={styles.metricLabel}>{m.label}</Text>
          </View>
        ))}
      </View>

      {healthMsg ? (
        <Text
          style={[
            styles.health,
            stats.health === 'empty' || stats.health === 'low'
              ? styles.healthUrgent
              : styles.healthSoft,
          ]}
        >
          {healthMsg}
        </Text>
      ) : (
        <Text style={styles.rule}>
          1 crédit = 1 accès · réservé à la distribution, débité à l’ouverture de la carte
        </Text>
      )}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    gap: spacing.sm,
    paddingTop: spacing.xs,
    paddingBottom: spacing.md,
  },
  skeleton: {
    height: 200,
    backgroundColor: colors.surfaceElevated,
    opacity: 0.55,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.accentText,
  },
  label: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    color: colors.textSecondary,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 10,
  },
  balance: {
    fontFamily: fonts.display,
    fontSize: 56,
    lineHeight: 60,
    letterSpacing: -1.5,
    color: colors.textPrimary,
  },
  unit: {
    fontFamily: fonts.sansMedium,
    fontSize: 16,
    color: colors.textSecondary,
    paddingBottom: 6,
  },
  metrics: {
    flexDirection: 'row',
    marginTop: spacing.xs,
    paddingTop: spacing.sm,
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  metric: {
    flex: 1,
    gap: 2,
  },
  metricValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  metricLabel: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    color: colors.textSecondary,
  },
  rule: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 18,
    color: colors.textSecondary,
    marginTop: 2,
  },
  health: {
    fontFamily: fonts.sansMedium,
    fontSize: 13,
    lineHeight: 19,
    marginTop: 2,
  },
  healthUrgent: {
    color: colors.warning,
  },
  healthSoft: {
    color: colors.textSecondary,
  },
}));
