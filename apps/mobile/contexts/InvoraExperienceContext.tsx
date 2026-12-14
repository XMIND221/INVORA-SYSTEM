import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { useRouter, useSegments } from 'expo-router';
import { useAuth } from '@/contexts/AuthContext';
import { useRole } from '@/contexts/RoleContext';
import { hapticLight } from '@/lib/haptics';
import { INVORA_V1 } from '@/lib/invora-v1';
import { resolveRouteKey } from '@/lib/navigation-engine';
import { setThemeSpace } from '@/lib/theme-store';
import {
  experienceHomeRoute,
  experienceToBackendRole,
  peekPreferredExperience,
  readPreferredExperience,
  resolveExperienceSwitchHref,
  writePreferredExperience,
  type InvoraExperienceId,
} from '@/lib/preferred-invora-space';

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
  const segments = useSegments();
  const userId = user?.id;

  const [experience, setExperienceState] = useState<InvoraExperienceId>(() => {
    if (!INVORA_V1.venueVisitorLive) return 'organisateur';
    const peek = peekPreferredExperience(userId);
    if (peek) return peek;
    return availableRoles.includes('organisateur') ? 'organisateur' : 'visiteur';
  });
  const [ready, setReady] = useState(false);
  const experienceRef = useRef(experience);
  experienceRef.current = experience;

  useEffect(() => {
    if (!userId) {
      const loggedOut = INVORA_V1.venueVisitorLive ? 'visiteur' : 'organisateur';
      experienceRef.current = loggedOut;
      setExperienceState(loggedOut);
      setReady(true);
      return;
    }
    let cancelled = false;
    void readPreferredExperience(userId).then((stored) => {
      if (cancelled) return;
      const latest = peekPreferredExperience(userId);
      const remembered = latest ?? stored;
      const next = !INVORA_V1.venueVisitorLive && remembered === 'visiteur' ? 'organisateur' : remembered;
      if (next) {
        experienceRef.current = next;
        setExperienceState(next);
        if (next !== remembered && userId) void writePreferredExperience(userId, next);
      } else {
        const initial = !INVORA_V1.venueVisitorLive || availableRoles.includes('organisateur')
          ? 'organisateur'
          : 'visiteur';
        experienceRef.current = initial;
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
      if (next === 'visiteur' && !INVORA_V1.venueVisitorLive) next = 'organisateur';
      if (next === experienceRef.current) {
        if (opts?.navigate === true) router.replace(experienceHomeRoute(next) as never);
        return;
      }
      hapticLight();
      experienceRef.current = next;
      setExperienceState(next);
      if (userId) void writePreferredExperience(userId, next);

      const dest = resolveExperienceSwitchHref(resolveRouteKey(segments as string[]), next, opts);
      if (dest) router.replace(dest as never);

      void prepareSpace(experienceToBackendRole(next))
        .catch(() => undefined)
        .then(() => {
          const latest = experienceRef.current;
          if (latest !== next) {
            return prepareSpace(experienceToBackendRole(latest)).catch(() => undefined);
          }
          return undefined;
        });
    },
    [prepareSpace, router, segments, userId],
  );

  /*
   * Thème lié à l'espace : organisateur (et espace établissement, même ouvert
   * depuis le profil visiteur) = clair ; visiteur = sombre.
   */
  const routeKey = resolveRouteKey(segments as string[]);
  const themeSpace =
    experience === 'organisateur' || routeKey.startsWith('compte/professionnel')
      ? 'organisateur'
      : 'visiteur';
  useEffect(() => {
    setThemeSpace(themeSpace);
  }, [themeSpace]);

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
