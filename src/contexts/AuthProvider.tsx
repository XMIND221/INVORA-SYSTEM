import { useEffect, type ReactNode } from 'react';
import { getSession, onAuthStateChange } from '@/supabase/auth';
import { profilesService } from '@/services';
import { useAuthStore } from '@/store/auth.store';

const SESSION_INIT_TIMEOUT_MS = 10_000;

function loadProfile(userId: string, setProfile: (p: Awaited<ReturnType<typeof profilesService.getProfile>>) => void) {
  void profilesService
    .getProfile(userId)
    .then(setProfile)
    .catch(() => setProfile(null));
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const { setSession, setUser, setProfile, setLoading } = useAuthStore();

  useEffect(() => {
    let mounted = true;
    const unblockTimer = window.setTimeout(() => {
      if (mounted) setLoading(false);
    }, SESSION_INIT_TIMEOUT_MS);

    void getSession()
      .then((session) => {
        if (!mounted) return;
        setSession(session);
        setUser(session?.user ?? null);
        if (session?.user) {
          loadProfile(session.user.id, setProfile);
        } else {
          setProfile(null);
        }
      })
      .catch(() => {
        if (!mounted) return;
        setSession(null);
        setUser(null);
        setProfile(null);
      })
      .finally(() => {
        window.clearTimeout(unblockTimer);
        if (mounted) setLoading(false);
      });

    const { data: subscription } = onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);

      if (session?.user) {
        loadProfile(session.user.id, setProfile);
      } else {
        setProfile(null);
      }
    });

    return () => {
      mounted = false;
      window.clearTimeout(unblockTimer);
      subscription.subscription.unsubscribe();
    };
  }, [setSession, setUser, setProfile, setLoading]);

  return children;
}
