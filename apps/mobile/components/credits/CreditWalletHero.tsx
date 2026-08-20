import { StyleSheet, Text, View } from 'react-native';
import { ProgressRing } from '@/components/invora/Primitives';
import { CreditUsageBar } from '@/components/credits/CreditUsageBar';
import { Badge } from '@/components/ux/Badge';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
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

export function CreditWalletHero({ balance, loading }: Props) {
  useTheme();
  const stats = getCreditUsageStats(balance);
  const healthMsg = creditHealthMessage(stats.health);

  if (loading) {
    return <View style={[styles.shell, styles.skeleton]} />;
  }

  return (
    <View style={styles.shell}>
      <View style={styles.headerRow}>
        <Text style={styles.eyebrow}>Portefeuille INVORA</Text>
        <Badge label="Live" tone="success" />
      </View>

      <View style={styles.mainRow}>
        <View style={styles.balanceBlock}>
          <Text style={styles.balanceLabel}>Solde disponible</Text>
          <View style={styles.balanceRow}>
            <Text style={styles.balanceValue}>{formatCredits(balance.remaining)}</Text>
            <View style={styles.creditChip}>
              <Text style={styles.creditChipText}>CR</Text>
            </View>
          </View>
          <Text style={styles.balanceUnit}>crédits restants</Text>
        </View>
        <ProgressRing
          value={balance.used}
          max={stats.total || 1}
          size={100}
          label={`${stats.usedPct}%`}
          sublabel="utilisés"
          universe="inviter"
        />
      </View>

      <CreditUsageBar
        usedPct={stats.usedPct}
        health={stats.health}
        used={balance.used}
        remaining={balance.remaining}
      />

      <View style={styles.statsRow}>
        {[
          { label: 'Achetés', value: balance.purchased, accent: colors.textPrimary },
          { label: 'Réservés', value: balance.reserved, accent: colors.gold },
          { label: 'Consommés', value: balance.used, accent: colors.accentSecondary },
          { label: 'Dispo', value: balance.remaining, accent: colors.accent },
        ].map((stat) => (
          <View key={stat.label} style={styles.statPill}>
            <Text style={styles.statPillLabel} numberOfLines={1}>
              {stat.label}
            </Text>
            <Text style={[styles.statPillValue, { color: stat.accent }]} numberOfLines={1}>
              {formatCredits(stat.value)}
            </Text>
          </View>
        ))}
      </View>

      {healthMsg ? (
        <View
          style={[
            styles.alert,
            stats.health === 'empty' || stats.health === 'low' ? styles.alertUrgent : styles.alertWarn,
          ]}
        >
          <Text style={styles.alertText}>{healthMsg}</Text>
        </View>
      ) : null}

      <Text style={styles.hint}>
        1 claim = 1 crédit · À la publication, les places sont réservées (hold) jusqu’à la
        réclamation
      </Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surfaceElevated,
    padding: spacing.cardPaddingLarge,
    overflow: 'hidden',
    gap: spacing.md,
  },
  skeleton: {
    height: 260,
    backgroundColor: colors.surfaceElevated,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  eyebrow: {
    fontFamily: fonts.mono,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  mainRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
  balanceBlock: {
    flex: 1,
    minWidth: 0,
  },
  balanceLabel: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
  },
  balanceRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    gap: 8,
    marginTop: 4,
  },
  balanceValue: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 40,
    lineHeight: 44,
    color: colors.accent,
    letterSpacing: -0.5,
  },
  creditChip: {
    marginBottom: 6,
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: radius.packageSm,
    borderWidth: 1,
    borderColor: colors.borderAccent,
    backgroundColor: colors.accentSubtle,
  },
  creditChipText: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 10,
    letterSpacing: 1,
    color: colors.accentText,
  },
  balanceUnit: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    marginTop: 2,
  },
  statsRow: {
    flexDirection: 'row',
    gap: 8,
  },
  statPill: {
    flex: 1,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 8,
    minWidth: 0,
  },
  statPillLabel: {
    fontFamily: fonts.sans,
    fontSize: 9,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    color: colors.textSecondary,
  },
  statPillValue: {
    marginTop: 4,
    fontFamily: fonts.monoSemiBold,
    fontSize: 15,
  },
  alert: {
    borderRadius: radius.md,
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  alertUrgent: {
    borderColor: colors.warning,
    backgroundColor: colors.warningSubtle,
  },
  alertWarn: {
    borderColor: colors.accent,
    backgroundColor: colors.accentSubtle,
  },
  alertText: {
    fontFamily: fonts.sans,
    fontSize: 12,
    lineHeight: 17,
    color: colors.textPrimary,
  },
  hint: {
    fontFamily: fonts.sans,
    fontSize: 11,
    lineHeight: 16,
    color: colors.textMuted,
  },
}));
