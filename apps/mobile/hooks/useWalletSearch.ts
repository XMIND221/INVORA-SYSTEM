import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { searchUserWalletAccesses } from '@/services/wallet.service';

export function useWalletSearch(query: string) {
  const { user } = useAuth();
  const trimmed = query.trim();

  return useQuery({
    queryKey: ['wallet-search', user?.id, trimmed],
    queryFn: () => searchUserWalletAccesses(user!.id, trimmed),
    enabled: !!user?.id && trimmed.length >= 2,
    staleTime: 15_000,
  });
}
