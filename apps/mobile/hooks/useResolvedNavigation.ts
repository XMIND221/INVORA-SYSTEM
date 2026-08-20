import { useMemo } from 'react';
import { useInvoraExperience } from '@/contexts/InvoraExperienceContext';
import {
  navigationForExperience,
  type ResolvedNavigationPayload,
} from '@/lib/navigation-engine';

/**
 * Barre d'onglets — une seule source : l'espace UX (Visiteur | Organisateur).
 * RoleContext / mergeNavigationForRoles ne pilotent plus les tabs.
 */
export function useResolvedNavigation(): ResolvedNavigationPayload {
  const { experience, isVisitor } = useInvoraExperience();

  return useMemo(() => {
    const space = isVisitor || experience === 'visiteur' ? 'visiteur' : 'organisateur';
    return navigationForExperience(space);
  }, [experience, isVisitor]);
}
