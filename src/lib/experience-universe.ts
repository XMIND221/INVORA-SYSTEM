import type { EventUniverse } from '@/types/event';
import type { ExperienceSpace } from '@/hooks/useAccountExperiences';

/**
 * Type d’expérience (studio + colonne `events.universe`).
 * Une expérience = un seul univers métier : inviter OU vendre (enum Postgres, pas hybride).
 */
export function isOperationalUniverseSpace(
  universe: EventUniverse,
  space: 'inviter' | 'vendre',
): boolean {
  return universe === space;
}

/** DIFFUSION et SCANNER sont transversaux — disponibles pour tout type publié. */
export function isTransversalHubSpace(space: ExperienceSpace): boolean {
  return space === 'diffusion' || space === 'scanner';
}

export function canAccessOperationalSpace(
  universe: EventUniverse,
  space: ExperienceSpace,
): boolean {
  if (isTransversalHubSpace(space)) return true;
  if (space === 'inviter' || space === 'vendre') {
    return isOperationalUniverseSpace(universe, space);
  }
  return false;
}

export type HubSpaceUiState = 'primary' | 'active' | 'inactive';

export function hubSpaceUiState(
  universe: EventUniverse,
  space: ExperienceSpace,
): HubSpaceUiState {
  if (space === 'inviter' || space === 'vendre') {
    if (universe === space) return 'primary';
    return 'inactive';
  }
  return 'active';
}
