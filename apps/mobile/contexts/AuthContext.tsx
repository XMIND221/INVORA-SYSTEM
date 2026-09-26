import type { Session, User } from '@supabase/supabase-js';
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { InteractionManager } from 'react-native';
import { consumePendingAuthChannel } from '@/lib/auth-channel';
import { fetchProfile } from '@/services/profile.service';
import { getSession } from '@/services/auth.service';
import { bootstrapAuthenticatedSession } from '@/services/auth-bootstrap.service';
import { upsertDeviceSession } from '@/services/device-session.service';
import { supabase } from '@/lib/supabase';
import type { Profile } from '@invora-types/database';

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  profile: Profile | null;
  loading: boolean;
  refreshProfile: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

const DEV_AUTH_FALLBACK: AuthContextValue = {
  session: null,
  user: null,
  profile: null,
  loading: true,
  refreshProfile: async () => {},
};

function deferNonCritical(work: () => void) {
  InteractionManager.runAfterInteractions(() => {
    work();
  });
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);

  const loadProfile = useCallback(async (userId: string) => {
    try {
      const p = await fetchProfile(userId);
      setProfile(p);
    } catch {
      setProfile(null);
    }
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user?.id) await loadProfile(user.id);
  }, [loadProfile, user?.id]);

  useEffect(() => {
    let mounted = true;

    deferNonCritical(() => {
      void upsertDeviceSession(null).catch(() => undefined);
    });

    void getSession()
      .then((s) => {
        if (!mounted) return;
        setSession(s);
        setUser(s?.user ?? null);
        setLoading(false);
        if (s?.user) {
          // Profil + bootstrap après première peinture (UI immédiate)
          deferNonCritical(() => {
            void loadProfile(s.user!.id);
            void upsertDeviceSession(s.user!.id);
            void bootstrapAuthenticatedSession(s.user!, 'email');
          });
        }
      })
      .catch(async () => {
        // Refresh token AsyncStorage obsolète (reset MDP, session révoquée).
        try {
          await supabase.auth.signOut({ scope: 'local' });
        } catch {
          /* ignore */
        }
        if (!mounted) return;
        setSession(null);
        setUser(null);
        setProfile(null);
        setLoading(false);
      });

    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (event === 'TOKEN_REFRESHED' && !s) {
        void supabase.auth.signOut({ scope: 'local' });
      }
      setSession(s);
      setUser(s?.user ?? null);
      setLoading(false);
      if (s?.user) {
        deferNonCritical(() => {
          void loadProfile(s.user!.id);
          if (event === 'SIGNED_IN') {
            const channel = consumePendingAuthChannel();
            void bootstrapAuthenticatedSession(s.user!, channel);
          }
        });
      } else {
        setProfile(null);
        deferNonCritical(() => {
          void upsertDeviceSession(null);
        });
      }
    });

    return () => {
      mounted = false;
      sub.subscription.unsubscribe();
    };
  }, [loadProfile]);

  const value = useMemo(
    () => ({ session, user, profile, loading, refreshProfile }),
    [session, user, profile, loading, refreshProfile],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (ctx) return ctx;
  if (__DEV__) return DEV_AUTH_FALLBACK;
  throw new Error('useAuth must be used within AuthProvider');
}
