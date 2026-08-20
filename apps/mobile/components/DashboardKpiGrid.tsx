import { StyleSheet, Text, View } from 'react-native';
import type { DashboardKpis } from '@/hooks/useDashboardKpis';
import { formatFcfa } from '@/lib/format-fcfa';
import { colors, fonts, radius, spacing,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';

type Item = { key: keyof DashboardKpis; label: string; format?: 'money' };

const ITEMS: Item[] = [
  { key: 'activeExperiences', label: 'Actives' },
  { key: 'ticketsSold', label: 'Billets' },
  { key: 'invitationsSent', label: 'Invitations' },
  { key: 'scansToday', label: 'Scans' },
  { key: 'revenueFcfa', label: 'Revenus', format: 'money' },
];

export function DashboardKpiGrid({ kpis, showRevenue = true }: { kpis: DashboardKpis; showRevenue?: boolean }) {
  useTheme();
  const visible = showRevenue ? ITEMS : ITEMS.filter((i) => i.key !== 'revenueFcfa');

  return (
    <View style={styles.grid}>
      {visible.map((item) => {
        const raw = kpis[item.key];
        const value =
          item.format === 'money' ? formatFcfa(raw) : String(raw);
        return (
          <View key={item.key} style={styles.cell}>
            <Text style={styles.value} numberOfLines={1}>
              {value}
            </Text>
            <Text style={styles.label}>{item.label}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = createThemedStyles(() => ({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: spacing.sm,
    marginBottom: spacing.md,
  },
  cell: {
    width: '31%',
    minWidth: 96,
    flexGrow: 1,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingVertical: spacing.sm + 2,
    paddingHorizontal: spacing.sm,
    alignItems: 'center',
  },
  value: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 15,
    color: colors.foreground,
  },
  label: {
    marginTop: 2,
    fontFamily: fonts.sans,
    fontSize: 10,
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
  },
}));
