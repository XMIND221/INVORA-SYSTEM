import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/contexts/RoleContext';
import { hapticLight } from '@/lib/haptics';
import {
  experienceHomeRoute,
  experienceToBackendRole,
  peekPreferredExperience,
  readPreferredExperience,
  writePreferredExperience,
  type InvoraExperienceId,
} from '@/lib/preferred-invora-space';
import { ensureOrganizerRoleForMobileSession } from '@/services/organizer-role.service';

type InvoraExperienceContextValue = {
  experience: InvoraExperienceId;
  ready: boolean;
  isVisitor: boolean;
  isOrganizer: boolean;
  setExperience: (next: InvoraExperienceId, opts?: { navigate?: boolean }) => Promise<void>;
};

const InvoraExperienceContext = createContext<InvoraExperienceContextValue | null>(null);

/**
 * Espace UX courant (Organisateur | Visiteur).
 * Compte unique — bascule instantanée, sans déconnexion.
 */
export function InvoraExperienceProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const { prepareSpace, availableRoles } = useRole();
  const router = useRouter();
  const userId = user?.id;

  const [experience, setExperienceState] = useState<InvoraExperienceId>(() => {
    const peek = peekPreferredExperience(userId);
    if (peek) return peek;
    return availableRoles.includes('organisateur') ? 'organisateur' : 'visiteur';
  });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!userId) {
      setExperienceState('visiteur');
      setReady(true);
      return;
    }
    let cancelled = false;
    void readPreferredExperience(userId).then((stored) => {
      if (cancelled) return;
      if (stored) {
        setExperienceState(stored);
      } else {
        const initial = availableRoles.includes('organisateur') ? 'organisateur' : 'visiteur';
        setExperienceState(initial);
        void writePreferredExperience(userId, initial);
      }
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- hydrate once per user
  }, [userId]);

  const setExperience = useCallback(
    async (next: InvoraExperienceId, opts?: { navigate?: boolean }) => {
      const navigate = opts?.navigate !== false;
      if (next === experience) {
        if (navigate) router.replace(experienceHomeRoute(next) as never);
        return;
      }
      hapticLight();
      setExperienceState(next);
      if (userId) void writePreferredExperience(userId, next);

      try {
        if (next === 'organisateur' && userId) {
          await ensureOrganizerRoleForMobileSession(userId);
        }
        await prepareSpace(experienceToBackendRole(next));
      } catch {
        /* navigation UX reste prioritaire */
      }

      if (navigate) {
        router.replace(experienceHomeRoute(next) as never);
      }
    },
    [experience, prepareSpace, router, userId],
  );

  const value = useMemo(
    (): InvoraExperienceContextValue => ({
      experience,
      ready,
      isVisitor: experience === 'visiteur',
      isOrganizer: experience === 'organisateur',
      setExperience,
    }),
    [experience, ready, setExperience],
  );

  return (
    <InvoraExperienceContext.Provider value={value}>{children}</InvoraExperienceContext.Provider>
  );
}

export function useInvoraExperience(): InvoraExperienceContextValue {
  const ctx = useContext(InvoraExperienceContext);
  if (!ctx) {
    return {
      experience: 'visiteur',
      ready: true,
      isVisitor: true,
      isOrganizer: false,
      setExperience: async () => undefined,
    };
  }
  return ctx;
}
