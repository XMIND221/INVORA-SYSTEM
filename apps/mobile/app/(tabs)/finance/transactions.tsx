import { StyleSheet, Text, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { useOrganizerFinanceReport } from '@/hooks/useOrganizerFinance';
import { formatFcfa } from '@/lib/format-fcfa';
import { formatUniverse } from '@/lib/finance-display';
import { formatUserError } from '@/lib/user-error';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function FinanceTransactionsScreen() {
  const report = useOrganizerFinanceReport();

  return (
    <Screen title="Transactions" description="Répartitions figées à la validation du paiement.">
      {report.isLoading ? <LoadingState label="Chargement…" /> : null}
      {report.isError ? (
        <ErrorState
          message={formatUserError(report.error, 'finance')}
          onRetry={() => void report.refetch()}
        />
      ) : null}

      {!report.isLoading && !report.isError ? (
        report.data?.rows.length === 0 ? (
          <Text style={styles.empty}>Aucune transaction enregistrée.</Text>
        ) : (
          report.data?.rows.map((row, index) => (
            <View key={`${row.at}-${row.reference ?? index}`} style={styles.row}>
              <View style={styles.rowHead}>
                <Text style={styles.universe}>{formatUniverse(row.universe)}</Text>
                <Text style={styles.date}>
                  {row.at ? new Date(row.at).toLocaleDateString('fr-FR') : '—'}
                </Text>
              </View>
              <Text style={styles.gross}>{formatFcfa(row.grossFcfa ?? 0)}</Text>
              <Text style={styles.meta}>
                Net organisateur {formatFcfa(row.organizerNetFcfa ?? 0)} · Commission INVORA{' '}
                {formatFcfa(row.invoraCommissionFcfa ?? 0)}
              </Text>
              {(row.partnerCommissionFcfa ?? 0) > 0 ? (
                <Text style={styles.meta}>
                  Partenaire {formatFcfa(row.partnerCommissionFcfa ?? 0)}
                </Text>
              ) : null}
              {row.reference ? <Text style={styles.ref}>Réf. {row.reference}</Text> : null}
            </View>
          ))
        )
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  empty: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground },
  row: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rowHead: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  universe: {
    fontFamily: fonts.sansSemiBold,
    fontSize: 11,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: colors.primary,
  },
  date: { fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  gross: { marginTop: spacing.xs, fontFamily: fonts.sansSemiBold, fontSize: 18, color: colors.foreground },
  meta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
  ref: { marginTop: 4, fontFamily: fonts.sans, fontSize: 11, color: colors.mutedForeground },
});
