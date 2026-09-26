import { Text, View } from 'react-native';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { CreditHealth } from '@/lib/invora-credits';

type Props = {
  usedPct: number;
  health?: CreditHealth;
  used?: number;
  remaining?: number;
};

/** Barre de consommation minimale — une piste, un fill. */
export function CreditUsageBar({ usedPct, health = 'healthy', used, remaining }: Props) {
  useTheme();
  const clamped = Math.min(100, Math.max(0, usedPct));
  const fill =
    health === 'empty'
      ? colors.destructive
      : health === 'low'
        ? colors.warning
        : health === 'medium'
          ? colors.gold
          : colors.accent;

  return (
    <View style={styles.wrap}>
      <View style={styles.track}>
        <View style={[styles.fill, { width: `${clamped}%`, backgroundColor: fill }]} />
      </View>
      {used != null && remaining != null ? (
        <View style={styles.footer}>
          <Text style={styles.footerText}>{used.toLocaleString('fr-FR')} utilisés</Text>
          <Text style={styles.footerText}>{remaining.toLocaleString('fr-FR')} restants</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 8 },
  track: {
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.borderStrong,
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 2,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  footerText: {
    fontFamily: fonts.sansMedium,
    fontSize: 12,
    color: colors.textSecondary,
  },
}));
