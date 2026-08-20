import { StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import type { CreditHealth } from '@/lib/invora-credits';

type Props = {
  usedPct: number;
  health?: CreditHealth;
  used?: number;
  remaining?: number;
};

const barColors: Record<CreditHealth, readonly [string, string]> = {
  healthy: ['#E8C547', '#6B8EFF'],
  medium: ['#E8C547', '#C9A227'],
  low: ['#FB923C', '#EF4444'],
  empty: ['#EF4444', '#B91C1C'],
};

export function CreditUsageBar({ usedPct, health = 'healthy', used, remaining }: Props) {
  useTheme();
  const clamped = Math.min(100, Math.max(0, usedPct));

  return (
    <View style={styles.wrap}>
      <View style={styles.legendRow}>
        <Text style={styles.legendLabel}>Consommation</Text>
        <Text style={styles.legendPct}>{clamped}%</Text>
      </View>
      <View style={styles.track}>
        <LinearGradient
          colors={[...barColors[health]]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={[styles.fill, { width: `${clamped}%` }]}
        />
      </View>
      {used != null && remaining != null ? (
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            <Text style={styles.footerValue}>{used.toLocaleString('fr-FR')}</Text> utilisés
          </Text>
          <Text style={styles.footerText}>
            <Text style={[styles.footerValue, styles.footerHighlight]}>{remaining.toLocaleString('fr-FR')}</Text>{' '}
            restants
          </Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { gap: 8 },
  legendRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  legendLabel: {
    fontFamily: fonts.sans,
    fontSize: 10,
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: colors.mutedForeground,
  },
  legendPct: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    color: colors.foreground,
  },
  track: {
    height: 8,
    borderRadius: 999,
    backgroundColor: 'rgba(255,255,255,0.08)',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
    borderRadius: 999,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 8,
  },
  footerText: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
  },
  footerValue: {
    fontFamily: fonts.sansSemiBold,
    color: colors.foreground,
  },
  footerHighlight: {
    color: colors.gold,
  },
}));
