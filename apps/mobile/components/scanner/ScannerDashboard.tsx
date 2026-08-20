import { StyleSheet, Text, View } from 'react-native';
import type { ScannerLiveStatsExtended } from '@/services/scanner.service';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

function Cell({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View
      style={styles.cell}
      accessibilityRole="text"
      accessibilityLabel={`${label} : ${value}`}
    >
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
  useTheme();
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
    <View style={styles.wrap} accessibilityLabel="Statistiques scanner du jour">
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

const styles = createThemedStyles(() => ({
  wrap: { marginBottom: spacing.sm },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  cell: {
    width: '31%',
    minWidth: 96,
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm,
    paddingHorizontal: 4,
    alignItems: 'center',
    minHeight: 56,
    justifyContent: 'center',
  },
  value: {
    fontFamily: fonts.monoSemiBold,
    fontSize: 15,
    color: colors.textPrimary,
  },
  label: {
    marginTop: 2,
    fontSize: 10,
    lineHeight: 13,
    textTransform: 'uppercase',
    letterSpacing: 0.4,
    color: colors.textMuted,
    fontFamily: fonts.sans,
    textAlign: 'center',
  },
}));
