import type { HubModuleId } from '@/lib/invora-role-taxonomy';
import { INVITER_DISTRIBUTION_ROUTE } from '@/lib/mes-acces-routes';

/** Map hub route segment → module id for access control */
export const HUB_ROUTE_MODULE: Record<string, HubModuleId> = {
  index: 'overview',
  apercu: 'overview',
  'mes-acces': 'mes-acces',
  invitations: 'invitations',
  invites: 'invites',
  'pass-digitaux': 'pass-digitaux',
  distribute: 'invitations',
  billets: 'billets',
  wallet: 'wallet',
  studio: 'studio',
  'cartes-sociales': 'studio',
  supports: 'supports',
  'scanner-share': 'scanner-share',
  equipe: 'equipe',
  statistiques: 'statistiques',
  activite: 'activite',
  collaborateurs: 'collaborateurs',
  parametres: 'parametres',
  partenaires: 'partenaires',
  participants: 'mes-acces',
  badges: 'mes-acces',
  'jour-j': 'scanner-share',
  scanner: 'scanner-share',
  vorax: 'vorax',
  'plan-de-salle': 'plan-de-salle',
};

export function hubModuleFromRoute(route: string): HubModuleId | null {
  const normalized = route.replace(/^\//, '');
  if (normalized === INVITER_DISTRIBUTION_ROUTE || normalized.endsWith('/distribute')) {
    return HUB_ROUTE_MODULE.distribute;
  }
  const key = normalized.split('/').pop() ?? normalized;
  return HUB_ROUTE_MODULE[key] ?? null;
}

export function hubModuleFromActiveId(activeId: string): HubModuleId | null {
  return HUB_ROUTE_MODULE[activeId] ?? null;
}
