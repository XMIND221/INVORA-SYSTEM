import { StyleSheet, Text, View } from 'react-native';
import type { ScannerLiveStatsExtended } from '@/services/scanner.service';
import { colors, fonts, radius, spacing } from '@/constants/theme';

function Cell({ label, value }: { label: string; value: string }) {
  return (
    <View style={styles.cell}>
      <Text style={styles.value}>{value}</Text>
      <Text style={styles.label}>{label}</Text>
    </View>
  );
}

export function ScannerDashboard({
  stats,
  lastSyncAt,
  pendingOffline,
}: {
  stats: ScannerLiveStatsExtended;
  lastSyncAt?: string | null;
  pendingOffline?: number;
}) {
  const lastScan = stats.lastScanAt
    ? new Date(stats.lastScanAt).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  const lastSync = lastSyncAt
    ? new Date(lastSyncAt).toLocaleTimeString('fr-FR', {
        hour: '2-digit',
        minute: '2-digit',
      })
    : '—';

  return (
    <View style={styles.wrap}>
      <View style={styles.grid}>
        <Cell label="Validés auj." value={String(stats.todayValidated)} />
        <Cell label="Refusés auj." value={String(stats.todayDenied)} />
        <Cell label="Total scans" value={String(stats.entered + stats.denied)} />
        <Cell label="Taux valid." value={`${stats.validationRate}%`} />
        <Cell label="Dernier scan" value={lastScan} />
        <Cell label="Sync" value={pendingOffline ? `+${pendingOffline}` : lastSync} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: {
    width: '31%',
    minWidth: 96,
    flexGrow: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    alignItems: 'center',
  },
  value: { fontFamily: fonts.sansSemiBold, fontSize: 14, color: colors.foreground },
  label: {
    marginTop: 2,
    fontSize: 9,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sans,
    textAlign: 'center',
  },
});
