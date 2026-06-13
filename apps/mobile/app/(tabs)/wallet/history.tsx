import { useRouter } from 'expo-router';
import { Screen } from '@/components/Screen';
import { WalletHistoryList } from '@/components/wallet/WalletHistoryList';
import { CtaButton } from '@/components/ux/CtaButton';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { useWalletHistory } from '@/hooks/useWalletHistory';
import { formatUserError, isOfflineError } from '@/lib/user-error';
import { spacing } from '@/constants/theme';

export default function WalletHistoryScreen() {
  const router = useRouter();
  const historyQuery = useWalletHistory();

  return (
    <Screen title="Historique Wallet" scroll>
      {historyQuery.isLoading ? <LoadingState skeleton count={4} /> : null}

      {historyQuery.isError ? (
        isOfflineError(historyQuery.error) ? (
          <OfflineState onRetry={() => void historyQuery.refetch()} />
        ) : (
          <ErrorState
            message={formatUserError(historyQuery.error, 'wallet')}
            onRetry={() => void historyQuery.refetch()}
          />
        )
      ) : null}

      {!historyQuery.isLoading && !historyQuery.isError && (historyQuery.data?.length ?? 0) === 0 ? (
        <EmptyState icon="time-outline" title="Aucun historique" />
      ) : null}

      {historyQuery.data && historyQuery.data.length > 0 ? (
        <WalletHistoryList entries={historyQuery.data} />
      ) : null}

      <CtaButton
        label="Retour Wallet"
        variant="secondary"
        onPress={() => router.push('/(tabs)/wallet')}
        style={{ marginTop: spacing.md }}
      />
    </Screen>
  );
}
