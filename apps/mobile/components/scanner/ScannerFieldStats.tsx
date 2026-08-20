import { StyleSheet, Text, View } from 'react-native';
import type { ScannerFieldAnalytics } from '@invora-types/scanner';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function ScannerFieldStats({ analytics }: { analytics: ScannerFieldAnalytics }) {
  useTheme();
  const gates = Object.entries(analytics.scansByGate ?? {});

  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Statistiques terrain</Text>
      <View style={styles.row}>
        <Stat label="Validés" value={String(analytics.validated)} />
        <Stat label="Refusés" value={String(analytics.denied)} />
        <Stat label="Pic horaire" value={analytics.peakHour} />
      </View>
      {gates.length > 0 ? (
        <View style={styles.gates}>
          {gates.map(([gate, count]) => (
            <Text key={gate} style={styles.gateLine}>
              Porte {gate} · {count}
            </Text>
          ))}
        </View>
      ) : null}
    </View>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.stat}>
      <Text style={styles.statValue}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: {
    marginTop: spacing.md,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  title: {
    fontSize: 10,
    letterSpacing: 1.4,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  row: { flexDirection: 'row', gap: spacing.sm },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  statLabel: { fontSize: 10, color: colors.mutedForeground, fontFamily: fonts.sans, marginTop: 2 },
  gates: { marginTop: spacing.sm },
  gateLine: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground, paddingVertical: 2 },
}));
