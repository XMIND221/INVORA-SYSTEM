import { StyleSheet, Text, View } from 'react-native';
import { formatFcfa } from '@/lib/format-fcfa';
import type { SmartWalletForecast } from '@/types/event-os';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function SmartWalletForecastCard({ forecast }: { forecast: SmartWalletForecast }) {
  useTheme();
  const max = Math.max(...forecast.curve, 1);

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Smart Wallet</Text>
      <View style={styles.row}>
        <Metric label="Revenus nets" value={formatFcfa(forecast.estimatedRevenueFcfa)} />
        <Metric label="Commission INVORA" value={formatFcfa(forecast.projectedCommissionFcfa)} />
      </View>
      <View style={styles.withdraw}>
        <Text style={styles.withdrawLabel}>Disponible</Text>
        <Text style={styles.withdrawValue}>{formatFcfa(forecast.recommendedWithdrawalFcfa)}</Text>
      </View>
      <View style={styles.curve}>
        {forecast.curve.map((v, i) => (
          <View key={i} style={[styles.bar, { height: Math.max(4, (v / max) * 48) }]} />
        ))}
      </View>
      <Text style={styles.trend}>Tendance · {forecast.trendLabel}</Text>
    </View>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.metric}>
      <Text style={styles.metricLabel}>{label}</Text>
      <Text style={styles.metricValue}>{value}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md },
  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium, marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  metric: { flex: 1 },
  metricLabel: { fontSize: 9, color: colors.mutedForeground, fontFamily: fonts.sansMedium, textTransform: 'uppercase', letterSpacing: 0.8 },
  metricValue: { marginTop: 4, fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  withdraw: { marginTop: spacing.md, padding: spacing.sm, backgroundColor: colors.background, borderRadius: radius.sm },
  withdrawLabel: { fontSize: 10, color: colors.mutedForeground, fontFamily: fonts.sansMedium },
  withdrawValue: { marginTop: 2, fontFamily: fonts.serif, fontSize: 20, color: colors.foreground },
  curve: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, height: 52, marginTop: spacing.md },
  bar: { flex: 1, backgroundColor: colors.foreground, borderRadius: 2, opacity: 0.7 },
  trend: { marginTop: spacing.sm, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
