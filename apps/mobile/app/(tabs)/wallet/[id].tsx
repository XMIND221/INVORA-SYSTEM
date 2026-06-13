import { useLocalSearchParams } from 'expo-router';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Screen } from '@/components/Screen';
import { WalletPassDetailExperience } from '@/components/wallet/WalletPassDetailExperience';
import { WalletOfflineBanner } from '@/components/wallet/WalletOfflineBanner';
import { EmptyState } from '@/components/states/EmptyState';
import { ErrorState } from '@/components/states/ErrorState';
import { LoadingState } from '@/components/states/LoadingState';
import { OfflineState } from '@/components/states/OfflineState';
import { useAuth } from '@/contexts/AuthContext';
import { formatUserError, isOfflineError } from '@/lib/user-error';
import { getWalletAccess } from '@/services/wallet.service';
import { getCachedAccess } from '@/services/wallet-cache.service';
import type { WalletAccess } from '@/types/wallet';

export default function WalletDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data: access, isLoading, isError, error, refetch } = useQuery({
    queryKey: ['wallet-access', user?.id, id],
    queryFn: () => getWalletAccess(user!.id, String(id)),
    enabled: !!user?.id && !!id,
    staleTime: 60_000,
    placeholderData: () => {
      const list = queryClient.getQueryData<WalletAccess[]>(['wallet-accesses', user?.id]);
      return list?.find((a) => a.accessId === String(id));
    },
  });

  const offline = isOfflineError(error);

  if (isLoading && !access) {
    return (
      <Screen eyebrow="Invora Pass" title="Chargement…">
        <LoadingState message="Ouverture de votre expérience…" />
      </Screen>
    );
  }

  if (isError && !access) {
    return (
      <Screen eyebrow="Invora Pass" title="Accès">
        {offline ? (
          <OfflineState
            onRetry={async () => {
              const cached = user?.id ? await getCachedAccess(user.id, String(id)) : undefined;
              if (cached) {
                queryClient.setQueryData(['wallet-access', user?.id, id], cached);
              } else {
                void refetch();
              }
            }}
          />
        ) : (
          <ErrorState message={formatUserError(error, 'wallet')} onRetry={() => void refetch()} />
        )}
      </Screen>
    );
  }

  if (!access) {
    return (
      <Screen eyebrow="Invora Pass" title="Accès">
        <EmptyState
          icon="ticket-outline"
          title="Pass introuvable"
          description="Ce pass n'existe pas ou n'est plus disponible."
        />
      </Screen>
    );
  }

  return (
    <Screen eyebrow="Invora Pass" title={access.eventTitle} scroll>
      {offline ? <WalletOfflineBanner synced /> : null}
      <WalletPassDetailExperience access={access} />
    </Screen>
  );
}
