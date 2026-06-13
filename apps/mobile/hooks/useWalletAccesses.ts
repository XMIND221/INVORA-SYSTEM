import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { loadOfflineWallet, listUserWalletAccesses } from '@/services/wallet.service';
import { isOfflineError } from '@/lib/user-error';

export function useWalletAccesses() {
  const { user, profile } = useAuth();
  return useQuery({
    queryKey: ['wallet-accesses', user?.id],
    queryFn: () =>
      listUserWalletAccesses(user!.id, {
        phone: profile?.phone ?? undefined,
        email: profile?.email ?? user?.email ?? undefined,
      }),
    enabled: !!user?.id,
    staleTime: 30_000,
    gcTime: 1000 * 60 * 60 * 24,
    retry: 2,
    placeholderData: (prev) => prev,
  });
}

export function useOfflineWallet() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['wallet-offline', user?.id],
    queryFn: () => loadOfflineWallet(user!.id),
    enabled: !!user?.id,
    staleTime: Infinity,
  });
}

export function useWalletWithOfflineFallback() {
  const online = useWalletAccesses();
  const offline = useOfflineWallet();

  const isOffline = online.isError && isOfflineError(online.error);
  const data = isOffline ? offline.data : online.data;
  const isLoading = online.isLoading && !data?.length;

  return {
    ...online,
    data,
    isLoading,
    isOffline,
    hasOfflineCache: (offline.data?.length ?? 0) > 0,
    offlineSyncedAt: offline.data?.length ? true : false,
  };
}
