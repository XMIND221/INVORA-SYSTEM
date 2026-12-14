import { Text, View } from 'react-native';
import { colors, fonts, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import {
  INVORA_CREDIT_PRICING,
  formatFcfa,
  formatPricingTierLabel,
  pricePerCreditForQuantity,
} from '@/lib/invora-credits';

type Props = {
  /** Quantité en cours de composition — met en avant le palier actif. */
  activeQuantity?: number;
};

/** Grille officielle + règles métier — bas d’écran Crédits. */
export function CreditPricingGuide({ activeQuantity = 0 }: Props) {
  useTheme();
  const activeUnit =
    activeQuantity > 0 ? pricePerCreditForQuantity(activeQuantity) : null;

  return (
    <View style={styles.root}>
      <Text style={styles.title}>Grille tarifaire</Text>
      <Text style={styles.lead}>
        Prix au crédit selon le volume total commandé. Plus vous rechargez, plus le tarif unitaire
        baisse. Le montant exact est toujours recalculé côté serveur.
      </Text>

      <View style={styles.table}>
        <View style={styles.tableHead}>
          <Text style={[styles.colRange, styles.headTxt]}>Volume</Text>
          <Text style={[styles.colPrice, styles.headTxt]}>Prix / crédit</Text>
        </View>
        {INVORA_CREDIT_PRICING.map((tier) => {
          const active =
            activeUnit != null && tier.pricePerCreditFcfa === activeUnit;
          const range =
            tier.maxCredits == null
              ? `${tier.minCredits}+`
              : `${tier.minCredits}–${tier.maxCredits}`;
          return (
            <View key={formatPricingTierLabel(tier)} style={[styles.row, active && styles.rowActive]}>
              <Text style={[styles.colRange, styles.cell, active && styles.cellActive]}>
                {range} crédits
              </Text>
              <Text style={[styles.colPrice, styles.cell, active && styles.cellActive]}>
                {formatFcfa(tier.pricePerCreditFcfa)}
              </Text>
            </View>
          );
        })}
      </View>

      <Text style={styles.sectionLabel}>Comment ça marche</Text>
      <View style={styles.rules}>
        {[
          '1 crédit = 1 accès (tous types confondus).',
          'À la publication / distribution, les crédits sont réservés.',
          'Ils ne sont débités que lorsque l’invité ouvre sa carte.',
          'Paiement via Bictorys : Wave, Orange Money ou carte bancaire.',
          'Les crédits achetés alimentent un solde unique, utilisable sur tous vos événements.',
        ].map((line) => (
          <View key={line} style={styles.ruleRow}>
            <View style={styles.bullet} />
            <Text style={styles.ruleText}>{line}</Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  root: {
    gap: spacing.sm,
    paddingTop: spacing.md,
    paddingBottom: spacing.lg,
  },
  title: {
    fontFamily: fonts.display,
    fontSize: 22,
    letterSpacing: -0.4,
    color: colors.textPrimary,
  },
  lead: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginBottom: 4,
  },
  table: {
    borderTopWidth: 1,
    borderTopColor: colors.borderStrong,
  },
  tableHead: {
    flexDirection: 'row',
    paddingVertical: 10,
    borderBottomWidth: 1,
    borderBottomColor: colors.borderStrong,
  },
  headTxt: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  row: {
    flexDirection: 'row',
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  rowActive: {
    backgroundColor: colors.accentSubtle,
    marginHorizontal: -spacing.screenGutter,
    paddingHorizontal: spacing.screenGutter,
  },
  colRange: { flex: 1.4 },
  colPrice: { flex: 1, textAlign: 'right' },
  cell: {
    fontFamily: fonts.sans,
    fontSize: 14,
    color: colors.textPrimary,
  },
  cellActive: {
    fontFamily: fonts.sansSemiBold,
    color: colors.accentText,
  },
  sectionLabel: {
    marginTop: spacing.md,
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.textSecondary,
  },
  rules: {
    gap: 10,
  },
  ruleRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
  },
  bullet: {
    width: 5,
    height: 5,
    borderRadius: 2.5,
    marginTop: 6,
    backgroundColor: colors.accent,
  },
  ruleText: {
    flex: 1,
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
  },
}));
