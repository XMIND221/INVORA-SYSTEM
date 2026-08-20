import type { HubModuleId } from '@/lib/invora-role-taxonomy';
import type { MotherCardUniverse } from '@/lib/mother-card';

/** Module hub utilisé pour la garde d'accès Distribution (VENDRE). */
export function distributionHubModule(universe: MotherCardUniverse): HubModuleId {
  return universe === 'inviter' ? 'invitations' : 'studio';
}

/**
 * INVITER : invitations OU studio (responsable invitations + communication).
 * VENDRE : studio uniquement.
 */
export function canAccessDistribution(
  canAccessModule: (module: HubModuleId) => boolean,
  universe: MotherCardUniverse,
): boolean {
  if (universe === 'vendre') {
    return canAccessModule('studio');
  }
  return canAccessModule('invitations') || canAccessModule('studio');
}

/** Filtre porte / route Distribution selon l'univers. */
export function canAccessDistributionRoute(
  canAccessModule: (module: HubModuleId) => boolean,
  universe: MotherCardUniverse,
  route: string,
  inviterDistributionRoute: string,
): boolean {
  if (universe === 'inviter' && route === inviterDistributionRoute) {
    return canAccessDistribution(canAccessModule, universe);
  }
  const mod = distributionHubModule(universe);
  if (route === 'studio') {
    return canAccessModule(mod);
  }
  return true;
}
