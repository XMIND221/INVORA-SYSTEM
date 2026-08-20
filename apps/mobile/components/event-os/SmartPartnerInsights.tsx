import { StyleSheet, Text, View } from 'react-native';
import type { SmartPartnerInsight } from '@/types/event-os';
import { formatFcfa } from '@/lib/format-fcfa';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

export function SmartPartnerInsights({ insight }: { insight: SmartPartnerInsight }) {
  useTheme();
  return (
    <View style={styles.wrap}>
      <Text style={styles.title}>Smart Partner Center</Text>
      <View style={styles.grid}>
        <Cell label="Meilleure campagne" value={insight.bestCampaign ?? '—'} />
        <Cell label="Meilleure catégorie" value={insight.bestCategory ?? '—'} />
        <Cell label="Solde + en attente" value={formatFcfa(insight.projectedRevenueFcfa)} />
      </View>
      {insight.recommendations.map((r) => (
        <Text key={r} style={styles.rec}>· {r}</Text>
      ))}
    </View>
  );
}

function Cell({ label, value }: { label: string; value: string }) {
  useTheme();
  return (
    <View style={styles.cell}>
      <Text style={styles.cellLabel}>{label}</Text>
      <Text style={styles.cellValue} numberOfLines={1}>{value}</Text>
    </View>
  );
}

const styles = createThemedStyles(() => ({
  wrap: { backgroundColor: colors.card, borderWidth: 1, borderColor: colors.border, borderRadius: radius.lg, padding: spacing.md, marginBottom: spacing.md },
  title: { fontSize: 10, letterSpacing: 1.6, textTransform: 'uppercase', color: colors.mutedForeground, fontFamily: fonts.sansMedium, marginBottom: spacing.sm },
  grid: { gap: spacing.sm },
  cell: { paddingVertical: spacing.xs },
  cellLabel: { fontSize: 9, color: colors.mutedForeground, fontFamily: fonts.sansMedium, textTransform: 'uppercase' },
  cellValue: { marginTop: 2, fontFamily: fonts.sansSemiBold, fontSize: 13, color: colors.foreground },
  rec: { marginTop: spacing.sm, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
}));
