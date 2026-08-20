import { StyleSheet, Text, View } from 'react-native';
import { formatFcfa } from '@/lib/format-fcfa';
import { PROFESSIONAL_PACK_FCFA } from '@/lib/vendre-pricing';
import { isPaytechTestMode } from '@/lib/paytech-env';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  planCode?: string | null;
  planStatus?: string | null;
};

/** Affiche la grille VENDRE officielle (pack 30k · 10 % · 4 %). */
export function ProfessionalPricingBanner({ planCode, planStatus }: Props) {
  useTheme();
  const active = planCode === 'pro' && (planStatus === 'active' || planStatus == null);

  return (
    <View style={styles.shell}>
      <Text style={styles.eyebrow}>Formule professionnelle</Text>
      <Text style={styles.title}>Pack {formatFcfa(PROFESSIONAL_PACK_FCFA)} / mois</Text>
      <Text style={styles.body}>
        Un seul pack · +10 % frais visiteur · 4 % commission établissement · INVORA net = brut −
        PayTech
      </Text>
      <View style={styles.row}>
        <Text style={styles.badge}>{active ? 'Actif' : 'À activer'}</Text>
        {isPaytechTestMode() ? <Text style={styles.test}>PayTech test</Text> : null}
      </View>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  shell: {
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: `${colors.accent}55`,
    backgroundColor: `${colors.accent}10`,
    padding: spacing.md,
    gap: 6,
    marginBottom: spacing.md,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
  title: {
    fontFamily: fonts.serif,
    fontSize: 20,
    color: colors.foreground,
  },
  body: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
    lineHeight: 18,
  },
  row: { flexDirection: 'row', gap: 8, marginTop: 4, alignItems: 'center' },
  badge: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 12,
    color: colors.accent,
  },
  test: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
}));
