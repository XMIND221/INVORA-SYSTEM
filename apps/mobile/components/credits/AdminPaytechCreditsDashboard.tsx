import { RefreshControl, ScrollView, Text } from 'react-native';
import {
  AdminError,
  AdminKpis,
  AdminLoading,
  AdminSectionTitle,
  fmtFcfa,
  fmtInt,
} from '@/components/admin/AdminKit';
import { colors, fonts, createThemedStyles } from '@/constants/theme';
import { useTheme } from '@/hooks/useTheme';
import { usePaytechCreditAdminDashboard } from '@/hooks/useInvoraCredits';

/** Ventes de crédits INVITER (tous moyens de paiement) — réservé à l’administration. */
export function AdminPaytechCreditsDashboard() {
  useTheme();
  const { data, isLoading, error, refetch, isRefetching } = usePaytechCreditAdminDashboard();

  return (
    <ScrollView
      contentContainerStyle={styles.body}
      refreshControl={<RefreshControl refreshing={isRefetching} tintColor={colors.gold} onRefresh={() => void refetch()} />}
    >
      <Text style={styles.intro}>
        Achats de crédits INVITER : 1 crédit = 1 accès. Chiffres calculés par le serveur à partir des
        paiements confirmés.
      </Text>

      {isLoading ? (
        <AdminLoading />
      ) : error || !data ? (
        <AdminError
          message={error instanceof Error ? error.message : 'Statistiques indisponibles ou accès refusé.'}
          onRetry={() => void refetch()}
        />
      ) : (
        <>
          <AdminSectionTitle title="Aujourd’hui" />
          <AdminKpis
            columns={3}
            items={[
              { label: 'Paiements', value: fmtInt(data.paymentsToday) },
              { label: "Chiffre d'affaires", value: fmtFcfa(data.revenueTodayFcfa), tone: 'gold' },
              { label: 'Crédits vendus', value: fmtInt(data.creditsSoldToday) },
            ]}
          />
          <AdminSectionTitle title="Ce mois" />
          <AdminKpis
            columns={3}
            items={[
              { label: 'Paiements', value: fmtInt(data.paymentsMonth) },
              { label: "Chiffre d'affaires", value: fmtFcfa(data.revenueMonthFcfa), tone: 'gold' },
              { label: 'Crédits vendus', value: fmtInt(data.creditsSoldMonth) },
            ]}
          />
          <AdminSectionTitle title="Transactions du mois" />
          <AdminKpis
            items={[
              { label: 'Réussies', value: fmtInt(data.successfulMonth), tone: 'success' },
              { label: 'Échouées', value: fmtInt(data.failedMonth), tone: data.failedMonth ? 'danger' : undefined },
            ]}
          />
        </>
      )}
    </ScrollView>
  );
}

const styles = createThemedStyles(() => ({
  body: { padding: 16, gap: 12, paddingBottom: 32 },
  intro: {
    fontFamily: fonts.sans,
    fontSize: 13,
    lineHeight: 20,
    color: colors.textSecondary,
  },
}));
