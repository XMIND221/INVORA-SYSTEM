import { ActivityIndicator, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { GlassPanel } from '@/components/ux/GlassPanel';
import { StatBadge } from '@/components/ux/StatBadge';
import { colors, fonts,
  createThemedStyles,
} from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { formatFcfa } from '@/lib/invora-credits';
import { usePaytechCreditAdminDashboard } from '@/hooks/useInvoraCredits';

function MetricCard({
  label,
  value,
  accent,
}: {
  label: string;
  value: string | number;
  accent?: boolean;
}) {
  useTheme();
  return (
    <View style={styles.metricCard}>
      <Text style={[styles.metricValue, accent && styles.metricValueAccent]}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

export function AdminPaytechCreditsDashboard() {
  useTheme();
  const { data, isLoading, refetch, isRefetching } = usePaytechCreditAdminDashboard();

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={() => refetch()} />}
    >
      <Text style={styles.intro}>
        Tableau de bord des achats de crédits INVORA via PayTech (V1 INVITER).
      </Text>

      {isLoading ? (
        <ActivityIndicator color={colors.accent2} style={styles.loader} />
      ) : !data ? (
        <GlassPanel>
          <Text style={styles.empty}>Statistiques indisponibles ou accès refusé.</Text>
        </GlassPanel>
      ) : (
        <>
          <GlassPanel>
            <Text style={styles.eyebrow}>Aujourd&apos;hui</Text>
            <View style={styles.grid}>
              <MetricCard label="Paiements" value={data.paymentsToday} />
              <MetricCard label="Chiffre d'affaires" value={formatFcfa(data.revenueTodayFcfa)} accent />
              <MetricCard label="Crédits vendus" value={data.creditsSoldToday} />
            </View>
          </GlassPanel>

          <GlassPanel>
            <Text style={styles.eyebrow}>Ce mois</Text>
            <View style={styles.grid}>
              <MetricCard label="Paiements" value={data.paymentsMonth} />
              <MetricCard label="Chiffre d'affaires" value={formatFcfa(data.revenueMonthFcfa)} accent />
              <MetricCard label="Crédits vendus" value={data.creditsSoldMonth} />
            </View>
          </GlassPanel>

          <GlassPanel>
            <Text style={styles.eyebrow}>Transactions (mois)</Text>
            <View style={styles.statsRow}>
              <StatBadge value={data.successfulMonth} label="réussies" accent={colors.accent2} />
              <StatBadge value={data.failedMonth} label="échouées" accent={colors.error} />
            </View>
          </GlassPanel>
        </>
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: { padding: 16, gap: 16, paddingBottom: 32 },
  intro: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    color: colors.mutedForeground,
  },
  loader: { marginVertical: 24 },
  eyebrow: {
    fontFamily: fonts.sansMedium,
    fontSize: 11,
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    marginBottom: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  metricCard: {
    flexGrow: 1,
    minWidth: '30%',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: 'rgba(255,255,255,0.03)',
  },
  metricValue: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 18,
    color: colors.foreground,
  },
  metricValueAccent: {
    color: colors.accent2,
    fontSize: 15,
  },
  metricLabel: {
    fontFamily: fonts.sans,
    fontSize: 11,
    color: colors.mutedForeground,
    marginTop: 4,
  },
  statsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  empty: {
    fontFamily: fonts.sans,
    fontSize: 13,
    color: colors.mutedForeground,
  },
}));
