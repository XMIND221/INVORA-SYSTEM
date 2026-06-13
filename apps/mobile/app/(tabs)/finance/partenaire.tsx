import { useMemo, useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { SmartPartnerInsights } from '@/components/event-os/SmartPartnerInsights';
import { PartnerSharePanel } from '@/components/partner/PartnerSharePanel';
import { HubStatPair, HubStatRow } from '@/components/experience-hub/HubStatPair';
import { buildPartnerInsights } from '@/lib/smart-partner-engine';
import { PressableClean } from '@/components/PressableClean';
import { Screen } from '@/components/Screen';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { useAuth } from '@/contexts/AuthContext';
import {
  useCreatePartnerWithdrawal,
  usePartnerFinanceDashboard,
  usePartnerFinanceReport,
  usePartnerWithdrawals,
} from '@/hooks/usePartnerFinance';
import { formatFcfa } from '@/lib/format-fcfa';
import { formatPayoutStatus, formatUniverse } from '@/lib/finance-display';
import { formatFinanceOperationError, formatUserError } from '@/lib/user-error';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function FinancePartenaireScreen() {
  const { user } = useAuth();
  const dashboard = usePartnerFinanceDashboard(user?.id);
  const report = usePartnerFinanceReport();
  const withdrawals = usePartnerWithdrawals(dashboard.data?.partnerId ?? undefined);
  const createWithdrawal = useCreatePartnerWithdrawal(dashboard.data?.partnerId ?? undefined);
  const [amount, setAmount] = useState('');

  const partnerInsight = useMemo(
    () => buildPartnerInsights(dashboard.data, report.data?.rows ?? []),
    [dashboard.data, report.data?.rows],
  );

  const isLoading = dashboard.isLoading || report.isLoading || withdrawals.isLoading;
  const isError = dashboard.isError || report.isError || withdrawals.isError;

  const submit = async () => {
    const value = parseInt(amount.replace(/\D/g, ''), 10);
    if (!value || value <= 0) {
      Alert.alert('Montant invalide', 'Saisissez un montant en FCFA.');
      return;
    }
    try {
      await createWithdrawal.mutateAsync(value);
      setAmount('');
      Alert.alert('Demande envoyée', 'Votre demande de retrait partenaire est en cours.');
    } catch {
      Alert.alert('Erreur', formatFinanceOperationError());
    }
  };

  if (!dashboard.data && !isLoading && !isError) {
    return (
      <Screen title="Partenaire">
        <Text style={styles.empty}>Compte partenaire non configuré.</Text>
      </Screen>
    );
  }

  return (
    <Screen
      title="Partenaire"
      description={
        dashboard.data?.displayId
          ? `ID ${dashboard.data.displayId}`
          : 'Commissions INVITER & VENDRE — wallet unique'
      }
    >
      {isLoading ? <LoadingState label="Chargement…" /> : null}
      {isError ? (
        <ErrorState
          message={formatUserError(dashboard.error ?? report.error ?? withdrawals.error, 'partner')}
          onRetry={() => {
            void dashboard.refetch();
            void report.refetch();
            void withdrawals.refetch();
          }}
        />
      ) : null}

      {!isLoading && !isError && dashboard.data ? (
        <>
          {dashboard.data.partnerCode ? (
            <PartnerSharePanel
              partnerCode={dashboard.data.partnerCode}
              campaigns={dashboard.data.campaigns}
              clicks={dashboard.data.clicks}
              conversions={dashboard.data.conversions}
            />
          ) : null}

          <HubStatRow>
            <HubStatPair label="Solde" value={formatFcfa(dashboard.data.availableFcfa)} />
            <HubStatPair label="Commissions" value={formatFcfa(dashboard.data.totalCommissionsFcfa)} />
            <HubStatPair label="Conversions" value={String(dashboard.data.conversions)} />
            <HubStatPair label="Retraits" value={formatFcfa(dashboard.data.withdrawnFcfa)} />
          </HubStatRow>

          <SmartPartnerInsights insight={partnerInsight} />

          <View style={[styles.form, { marginTop: spacing.md }]}>
            <Text style={styles.label}>Demande de retrait (FCFA)</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              placeholder="Montant"
              placeholderTextColor={colors.mutedForeground}
              value={amount}
              onChangeText={setAmount}
            />
            <PressableClean
              style={[styles.button, createWithdrawal.isPending && styles.buttonDisabled]}
              onPress={() => void submit()}
              pressedOpacity={0.9}
              disabled={createWithdrawal.isPending}
            >
              <Text style={styles.buttonText}>
                {createWithdrawal.isPending ? 'Envoi…' : 'Demander un retrait'}
              </Text>
            </PressableClean>
          </View>

          <Text style={styles.sectionTitle}>Historique commissions</Text>
          {report.data?.rows.length === 0 ? (
            <Text style={styles.empty}>Aucune commission enregistrée.</Text>
          ) : (
            report.data?.rows.slice(0, 20).map((row, index) => (
              <View key={`${row.at}-${index}`} style={styles.row}>
                <Text style={styles.rowAmount}>{formatFcfa(row.commissionFcfa ?? 0)}</Text>
                <Text style={styles.rowMeta}>
                  {formatUniverse(row.universe)} ·{' '}
                  {row.at ? new Date(row.at).toLocaleDateString('fr-FR') : '—'}
                </Text>
              </View>
            ))
          )}

          <Text style={[styles.sectionTitle, { marginTop: spacing.md }]}>Retraits</Text>
          {withdrawals.data?.length === 0 ? (
            <Text style={styles.empty}>Aucun retrait.</Text>
          ) : (
            withdrawals.data?.map((row) => (
              <View key={row.id} style={styles.row}>
                <Text style={styles.rowAmount}>{formatFcfa(row.amountFcfa)}</Text>
                <Text style={styles.rowMeta}>
                  {new Date(row.requestedAt).toLocaleDateString('fr-FR')} ·{' '}
                  {formatPayoutStatus(row.status)}
                </Text>
              </View>
            ))
          )}
        </>
      ) : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  form: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  label: { fontFamily: fonts.sansMedium, fontSize: 12, color: colors.mutedForeground, marginBottom: spacing.xs },
  input: {
    backgroundColor: colors.background,
    borderRadius: radius.sm,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    fontFamily: fonts.sans,
    fontSize: 16,
    color: colors.foreground,
    marginBottom: spacing.md,
  },
  button: {
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    padding: spacing.md,
    alignItems: 'center',
  },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { fontFamily: fonts.sansSemiBold, fontSize: 15, color: colors.primaryForeground },
  sectionTitle: {
    fontSize: 10,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
    color: colors.mutedForeground,
    fontFamily: fonts.sansMedium,
    marginBottom: spacing.sm,
  },
  empty: { fontFamily: fonts.sans, fontSize: 14, color: colors.mutedForeground },
  row: {
    backgroundColor: colors.card,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.sm,
  },
  rowAmount: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  rowMeta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
});
