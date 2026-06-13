import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/contexts/AuthContext';
import { getWalletHistory } from '@/services/wallet.service';

export function useWalletHistory() {
  const { user } = useAuth();
  return useQuery({
    queryKey: ['wallet-history', user?.id],
    queryFn: () => getWalletHistory(user!.id),
    enabled: !!user?.id,
    staleTime: 60_000,
  });
}
