import { LinearGradient } from 'expo-linear-gradient';
import { Text, View } from 'react-native';
import type { SmartWalletHomeStats } from '@/lib/wallet-premium';
import { colors, fonts, gradients, radius, spacing, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Props = {
  stats: SmartWalletHomeStats;
  holderName?: string;
};

export function SmartWalletHero({ stats, holderName }: Props) {
  useTheme();
  return (
    <LinearGradient colors={[...gradients.hero]} style={styles.card}>
      <Text style={styles.eyebrow}>INVORA WALLET</Text>
      <Text style={styles.title}>
        {holderName ? `Bonjour, ${holderName.split(' ')[0]}` : 'Vos expériences'}
      </Text>
      <Text style={styles.sub}>
        {stats.active} pass actifs · {stats.upcoming} à venir
        {stats.today > 0 ? ` · ${stats.today} aujourd'hui` : ''}
      </Text>
      <View style={styles.grid}>
        <Metric label="Billets" value={stats.tickets} />
        <Metric label="Invitations" value={stats.invitations} />
        <Metric label="VIP" value={stats.vip} />
        <Metric label="Utilisés" value={stats.used} />
      </View>
    </LinearGradient>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricValue}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  card: {
    borderRadius: radius.xl,
    padding: spacing.lg,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 10,
    letterSpacing: 2.5,
    color: colors.textMuted,
  },
  title: {
    marginTop: spacing.xs,
    fontFamily: fonts.displaySemiBold,
    fontSize: 26,
    color: colors.textPrimary,
  },
  sub: {
    marginTop: spacing.xs,
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.textSecondary,
    lineHeight: 18,
  },
  grid: {
    marginTop: spacing.lg,
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
  },
  metric: {
    minWidth: '22%',
    flexGrow: 1,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.sm,
    borderRadius: radius.md,
    backgroundColor: colors.surfaceElevated,
  },
  metricValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.textPrimary,
  },
  metricLabel: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 0.6,
    textTransform: 'uppercase',
    color: colors.textMuted,
  },
}));
