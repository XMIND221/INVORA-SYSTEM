import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { GlassPanel, StatBadge } from '@/components/invora/Primitives';
import { CreditUsageBar } from '@/components/credits/CreditUsageBar';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  INVORA_CREDIT_PRICING,
  formatCredits,
  formatPricingTierLabel,
  getCreditUsageStats,
  type InvoraCreditBalance,
} from '@/lib/invora-credits';

type Props = {
  balance: InvoraCreditBalance;
  compact?: boolean;
  showPricingHint?: boolean;
  /** Libellés portefeuille : achetés / consommés / restants */
  walletLabels?: boolean;
};

export function InvoraCreditsPanel({ balance, compact, showPricingHint, walletLabels }: Props) {
  useTheme();
  const purchasedLabel = walletLabels ? 'crédits achetés' : 'achetés';
  const usedLabel = walletLabels ? 'crédits consommés' : 'utilisés';
  const remainingLabel = walletLabels ? 'crédits restants' : 'restants';
  const stats = getCreditUsageStats(balance);

  if (compact) {
    return (
      <LinearGradient colors={['#1e1a2e', '#16161c']} style={styles.compactShell}>
        <Text style={styles.compactEyebrow}>Crédits INVORA</Text>
        <View style={styles.compactMain}>
          <View>
            <Text style={styles.compactLabel}>Restants</Text>
            <Text style={styles.compactValue}>{formatCredits(balance.remaining)}</Text>
          </View>
          <View style={styles.compactUsed}>
            <Text style={styles.compactUsedLabel}>Utilisés</Text>
            <Text style={styles.compactUsedValue}>{formatCredits(balance.used)}</Text>
          </View>
        </View>
      </LinearGradient>
    );
  }

  return (
    <GlassPanel>
      <Text style={styles.eyebrow}>{walletLabels ? 'Mon portefeuille' : 'Crédits INVORA'}</Text>

      <View style={styles.heroRow}>
        <View style={styles.heroBalance}>
          <Text style={styles.heroLabel}>Solde</Text>
          <Text style={styles.heroValue}>{formatCredits(balance.remaining)}</Text>
          <Text style={styles.heroUnit}>crédits disponibles</Text>
        </View>
      </View>

      <CreditUsageBar
        usedPct={stats.usedPct}
        health={stats.health}
        used={balance.used}
        remaining={balance.remaining}
      />

      <View style={styles.stats}>
        <StatBadge value={formatCredits(balance.purchased)} label={purchasedLabel} accent="inviter" />
        <StatBadge value={formatCredits(balance.reserved)} label="réservés" />
        <StatBadge value={formatCredits(balance.used)} label={usedLabel} />
        <StatBadge value={formatCredits(balance.remaining)} label={remainingLabel} accent="inviter" />
      </View>

      <Text style={styles.rule}>1 crédit = 1 carte · bloqué à la publication, retiré à l’ouverture</Text>

      {showPricingHint ? (
        <View style={styles.pricing}>
          <Text style={styles.pricingTitle}>Grille tarifaire</Text>
          {INVORA_CREDIT_PRICING.map((tier) => (
            <Text key={`${tier.minCredits}-${tier.maxCredits ?? 'plus'}`} style={styles.pricingRow}>
              {formatPricingTierLabel(tier)}
            </Text>
          ))}
        </View>
      ) : null}
    </GlassPanel>
  );
}

const styles = createThemedStyles(() => ({
  compactShell: {
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
    gap: 8,
  },
  compactEyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  compactMain: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  compactLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  compactValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 28,
    color: colors.gold,
    marginTop: 2,
  },
  compactUsed: { alignItems: 'flex-end' },
  compactUsedLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    color: colors.mutedForeground,
  },
  compactUsedValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
    marginTop: 2,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: 12,
  },
  heroRow: {
    marginBottom: 12,
  },
  heroBalance: {
    gap: 2,
  },
  heroLabel: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  heroValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 36,
    lineHeight: 40,
    color: colors.gold,
    letterSpacing: -0.5,
  },
  heroUnit: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  stats: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
    marginTop: 14,
  },
  rule: {
    marginTop: 12,
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
  },
  pricing: {
    marginTop: 16,
    gap: 4,
  },
  pricingTitle: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 13,
    color: colors.foreground,
    marginBottom: 4,
  },
  pricingRow: {
    fontFamily: fonts.sans,
    fontSize: 12,
    color: colors.mutedForeground,
    lineHeight: 18,
  },
}));
