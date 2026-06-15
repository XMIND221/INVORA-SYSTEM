/**
 * @deprecated Phase 12B — la navigation ne dépend plus du rôle UI.
 * Conservé pour compatibilité imports ; ne pas utiliser pour la garde de routes.
 */
import { useAuth } from '@/hooks/useAuth';
import type { UserRole } from '@/types/roles';

export type LovableRole = Exclude<UserRole, 'admin'>;

/** @deprecated */
export function getStoredRole(): LovableRole | null {
  return null;
}

/** @deprecated no-op Phase 12B */
export function setStoredRole(_role: LovableRole) {
  if (typeof window !== 'undefined') {
    window.localStorage.removeItem('invora.role');
  }
}

/** Fallback technique — préférer useAccountExperiences */
export function useRole(): LovableRole {
  const { profile } = useAuth();
  const r = profile?.primary_role;
  if (r === 'organisateur' || r === 'partenaire' || r === 'scanner' || r === 'participant') {
    return r;
  }
  return 'organisateur';
}

export const ROLE_LABEL: Record<LovableRole, string> = {
  organisateur: 'Organisateur',
  participant: 'Détenteur d’accès',
  partenaire: 'Partenaire',
  scanner: 'Scanner',
};

export const PILLAR_LABEL = {
  organisateur: 'Organisateur',
  invite: 'Détenteur d’accès',
  partenaire: 'Partenaire',
  scanner: 'Scanner',
  diffusion: 'Diffusion',
  /** @deprecated */
  rayonner: 'Diffusion',
} as const;
