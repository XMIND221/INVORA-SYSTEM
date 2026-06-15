import { useAuth } from '@/hooks/useAuth';

/** Auth initialisée — prêt à lancer les requêtes Supabase sans blocage infini. */
export function useAuthReady() {
  const { user, profile, isAuthenticated, isLoading: authLoading } = useAuth();
  const userId = user?.id;
  const canFetch = isAuthenticated && !!userId && !authLoading;

  return {
    user,
    userId,
    profile,
    isAuthenticated,
    authLoading,
    canFetch,
  };
}
