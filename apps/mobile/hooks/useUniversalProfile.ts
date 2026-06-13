import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import {
  buildLocalIdentityFallback,
  readCachedIdentity,
  writeCachedIdentity,
} from '@/lib/identity-cache';
import {
  ensureInvoraId,
  fetchUniversalProfile,
  updatePublicProfile,
} from '@/services/ecosystem-identity.service';
import type { UpdatePublicProfileInput, UniversalProfile } from '@/types/ecosystem-identity';

async function loadProfileWithFallback(
  userId: string,
  fullName?: string | null,
  email?: string | null,
): Promise<UniversalProfile> {
  const cached = await readCachedIdentity(userId);
  if (cached) return cached;

  try {
    await ensureInvoraId(userId);
    const remote = await fetchUniversalProfile(userId);
    await writeCachedIdentity(remote);
    return remote;
  } catch {
    const local = buildLocalIdentityFallback(userId, fullName, email);
    await writeCachedIdentity(local);
    return local;
  }
}

export function useUniversalProfile(
  userId?: string,
  options?: { fullName?: string | null; email?: string | null },
) {
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ['universal-profile', userId],
    queryFn: () => loadProfileWithFallback(userId!, options?.fullName, options?.email),
    enabled: !!userId,
    staleTime: 60_000,
    retry: 2,
    retryDelay: (attempt) => Math.min(1000 * 2 ** attempt, 8000),
  });

  const mutation = useMutation({
    mutationFn: (input: UpdatePublicProfileInput) => updatePublicProfile(input),
    onSuccess: async (data) => {
      queryClient.setQueryData(['universal-profile', data.userId], data);
      await writeCachedIdentity(data);
    },
  });

  const profile =
    query.data ??
    (userId ? buildLocalIdentityFallback(userId, options?.fullName, options?.email) : undefined);

  return {
    profile,
    isLoading: query.isLoading && !query.data,
    isError: query.isError && !profile,
    isOffline: query.isError && !!profile,
    error: query.error,
    refetch: query.refetch,
    updatePublicProfile: mutation.mutateAsync,
    isUpdating: mutation.isPending,
  };
}
