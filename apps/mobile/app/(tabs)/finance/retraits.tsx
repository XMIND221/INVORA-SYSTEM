import { useState } from 'react';
import { Alert, StyleSheet, Text, TextInput, View } from 'react-native';
import { Screen } from '@/components/Screen';
import { PressableClean } from '@/components/PressableClean';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { useAuth } from '@/contexts/AuthContext';
import {
  useCreateOrganizerPayout,
  useOrganizerFinanceDashboard,
  useOrganizerPayouts,
} from '@/hooks/useOrganizerFinance';
import { formatFcfa } from '@/lib/format-fcfa';
import { formatPayoutStatus } from '@/lib/finance-display';
import { formatFinanceOperationError, formatUserError } from '@/lib/user-error';
import { colors, fonts, radius, spacing } from '@/constants/theme';

export default function FinanceRetraitsScreen() {
  const { user } = useAuth();
  const dashboard = useOrganizerFinanceDashboard(user?.id);
  const payouts = useOrganizerPayouts();
  const createPayout = useCreateOrganizerPayout();
  const [amount, setAmount] = useState('');

  const available = dashboard.data?.availableFcfa ?? 0;
  const isLoading = dashboard.isLoading || payouts.isLoading;
  const isError = dashboard.isError || payouts.isError;

  const submit = async () => {
    const value = parseInt(amount.replace(/\D/g, ''), 10);
    if (!value || value <= 0) {
      Alert.alert('Montant invalide', 'Saisissez un montant en FCFA.');
      return;
    }
    try {
      await createPayout.mutateAsync(value);
      setAmount('');
      Alert.alert('Demande envoyée', 'Votre demande de retrait est en cours de traitement.');
    } catch {
      Alert.alert('Erreur', formatFinanceOperationError());
    }
  };

  return (
    <Screen title="Retraits" description={`Solde disponible : ${formatFcfa(available)}`}>
      {isLoading ? <LoadingState label="Chargement…" /> : null}
      {isError ? (
        <ErrorState
          message={formatUserError(dashboard.error ?? payouts.error, 'finance')}
          onRetry={() => {
            void dashboard.refetch();
            void payouts.refetch();
          }}
        />
      ) : null}

      {!isLoading && !isError ? (
        <>
          <View style={styles.form}>
            <Text style={styles.label}>Montant (FCFA)</Text>
            <TextInput
              style={styles.input}
              keyboardType="number-pad"
              placeholder="Ex. 50000"
              placeholderTextColor={colors.mutedForeground}
              value={amount}
              onChangeText={setAmount}
            />
            <PressableClean
              style={[styles.button, createPayout.isPending && styles.buttonDisabled]}
              onPress={() => void submit()}
              pressedOpacity={0.9}
              disabled={createPayout.isPending}
            >
              <Text style={styles.buttonText}>
                {createPayout.isPending ? 'Envoi…' : 'Demander un retrait'}
              </Text>
            </PressableClean>
          </View>

          <Text style={styles.sectionTitle}>Historique</Text>
          {payouts.data?.rows.length === 0 ? (
            <Text style={styles.empty}>Aucune demande de retrait.</Text>
          ) : (
            payouts.data?.rows.map((row) => (
              <View key={row.id} style={styles.row}>
                <View style={styles.rowBody}>
                  <Text style={styles.rowAmount}>{formatFcfa(row.amountFcfa)}</Text>
                  <Text style={styles.rowMeta}>
                    {new Date(row.requestedAt).toLocaleDateString('fr-FR')} ·{' '}
                    {formatPayoutStatus(row.status)}
                  </Text>
                </View>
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
  rowBody: { flex: 1 },
  rowAmount: { fontFamily: fonts.sansSemiBold, fontSize: 16, color: colors.foreground },
  rowMeta: { marginTop: 4, fontFamily: fonts.sans, fontSize: 12, color: colors.mutedForeground },
});
