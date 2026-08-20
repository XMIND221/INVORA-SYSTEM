import { StyleSheet, Text, View } from 'react-native';
import type { SmartScannerInsight } from '@/types/event-os';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

const TRAFFIC_LABEL = { low: 'Faible', normal: 'Normal', high: 'Élevé', peak: 'Pic' };

export function SmartScannerInsights({ insight }: { insight: SmartScannerInsight }) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Smart Scanner Center</Text>
      <View style={styles.row}>
        <Stat label="Trafic live" value={TRAFFIC_LABEL[insight.liveTraffic]} />
        <Stat label="Porte top" value={insight.topGate ?? '—'} />
        <Stat label="Pic" value={insight.peakHour ?? '—'} />
      </View>
      {insight.alerts.map((a) => (
        <Text key={a} style={styles.alert}>⚠ {a}</Text>
      ))}
      {insight.anomalies.map((a) => (
        <Text key={a} style={styles.anomaly}>◆ {a}</Text>
      ))}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.stat}>
      <Text style={styles.statLabel}>{label}</Text>
      <Text style={styles.statValue}>{value}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md, marginTop: spacing.md },
  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium, marginBottom: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, padding: spacing.sm, backgroundColor: colors.background, borderRadius: radius.sm },
  statLabel: { fontSize: 9, color: colors.mutedForeground, fontFamily: fonts.sansMedium, textTransform: 'uppercase' },
  statValue: { marginTop: 4, fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  alert: { marginTop: spacing.sm, fontFamily: fonts.sans, fontSize: 12, color: '#F59E0B' },
  anomaly: { marginTop: spacing.xs, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
}));
