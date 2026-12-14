import { Text, View } from 'react-native';
import { formatFcfa } from '@/lib/format-fcfa';
import { PROFESSIONAL_PACK_FCFA } from '@/lib/vendre-pricing';
import { isPaytechTestMode } from '@/lib/paytech-env';
import { colors, fonts, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  planCode?: string | null;
  planStatus?: string | null;
};

/** Présence gratuite — INVORA se rémunère sur les frais visiteur (10 %). Le lieu garde 100 %. */
export function ProfessionalPricingBanner({ planCode: _planCode, planStatus: _planStatus }: Props) {
  useTheme();

  return (
    <View style={styles.shell}>
      <Text style={styles.eyebrow}>Établissement INVORA</Text>
      <Text style={styles.title}>Présence gratuite</Text>
      <Text style={styles.body}>
        Inscription, profil et présence : {formatFcfa(PROFESSIONAL_PACK_FCFA)}. INVORA se rémunère
        sur les frais de service visiteur (+10 %). L’établissement conserve 100 % du prix du billet.
      </Text>
      <View style={styles.row}>
        <Text style={styles.badge}>Gratuit</Text>
        {isPaytechTestMode() ? <Text style={styles.test}>Bictorys test</Text> : null}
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
