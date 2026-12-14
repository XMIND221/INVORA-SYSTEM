import type { NavigationPayload, NavigationTab } from '@/services/permissions.service';
import type { AppRole } from '@/lib/role-capabilities';
import { ROLE_PERMISSION_KEYS } from '@/lib/invora-spaces';
import { hasEffectivePermission, resolveEffectivePermissions } from '@/lib/effective-permissions';
import { INVORA_V1, isVendreUiEnabled } from '@/lib/invora-v1';

/** Navigation organisateur — pilote événements (cartes reçues → Profil). */
export const ORGANIZER_TABS: NavigationTab[] = [
  { id: 'accueil', label: 'Accueil', icon: 'home', order: 1 },
  { id: 'evenements', label: 'Événements', icon: 'mother-cards', order: 2 },
  /** Récupérer une invitation d’événement organisateur (lien ou code). */
  { id: 'invitations', label: 'Accès', icon: 'acces', order: 3 },
  { id: 'compte', label: 'Profil', icon: 'person', order: 4 },
];

/** Navigation visiteur — le premier onglet s’appelle Accès (même écran Accueil). */
export const VISITOR_TABS: NavigationTab[] = [
  { id: 'accueil', label: 'Accès', icon: 'acces', order: 1 },
  { id: 'explorer', label: 'Explorer', icon: 'compass', order: 2 },
  { id: 'compte', label: 'Profil', icon: 'person', order: 3 },
];

/** Source unique des onglets — espace UX, pas le rôle backend. */
export function navigationForExperience(
  experience: 'visiteur' | 'organisateur',
): NavigationPayload {
  if (experience === 'visiteur' && INVORA_V1.venueVisitorLive) {
    return { defaultTab: 'accueil', tabs: VISITOR_TABS };
  }
  return { defaultTab: 'accueil', tabs: ORGANIZER_TABS };
}

/** @deprecated Utiliser ORGANIZER_TABS — conservé pour compatibilité imports. */
export const CANONICAL_TABS: NavigationTab[] = ORGANIZER_TABS;

export type ResolvedNavigationPayload = NavigationPayload;

/** Fallback navigation si RPC indisponible (PGRST202). */
export const FALLBACK_NAV: Record<AppRole, NavigationPayload> = {
  participant: {
    defaultTab: 'accueil',
    tabs: VISITOR_TABS,
  },
  organisateur: {
    defaultTab: 'accueil',
    tabs: CANONICAL_TABS,
  },
  partenaire: {
    defaultTab: 'accueil',
    tabs: [
      { id: 'accueil', label: 'Accueil', icon: 'home', order: 1 },
      { id: 'compte', label: 'Compte', icon: 'person', order: 2 },
    ],
  },
  scanner: {
    defaultTab: 'scanner',
    tabs: [
      { id: 'scanner', label: 'Scanner', icon: 'scan', order: 1 },
      { id: 'compte', label: 'Compte', icon: 'person', order: 2 },
    ],
  },
  admin: {
    defaultTab: 'accueil',
    tabs: CANONICAL_TABS,
  },
};

export type RoutePermission =
  | 'wallet.view'
  | 'events.view'
  | 'events.create'
  | 'scanner.use'
  | 'finance.view'
  | 'finance.partner'
  | 'partners.manage'
  | 'admin.audit'
  | 'admin.global';

/** Mapping route → permission minimale. */
export const ROUTE_PERMISSIONS: Record<string, RoutePermission> = {
  wallet: 'wallet.view',
  'wallet/history': 'wallet.view',
  evenements: 'events.view',
  invitations: 'events.view',
  statistiques: 'events.view',
  'evenements/create': 'events.create',
  scanner: 'scanner.use',
  finance: 'finance.view',
  'finance/partenaire': 'finance.partner',
  partenaires: 'partners.manage',
};

export function resolveRouteKey(segments: string[]): string {
  const tabsIdx = segments.indexOf('(tabs)');
  const parts = tabsIdx >= 0 ? segments.slice(tabsIdx + 1) : segments;
  return parts.filter((p) => !p.startsWith('[')).join('/');
}

export function canAccessRoute(
  routeKey: string,
  permissions: string[],
  role: AppRole,
  options?: { backendPermissions?: string[]; availableRoles?: AppRole[] },
): boolean {
  const availableRoles = options?.availableRoles ?? [role];
  const effective = resolveEffectivePermissions(
    permissions,
    options?.backendPermissions ?? [],
    availableRoles,
  );
  const allow = (perm: string) => hasEffectivePermission(perm, effective, role === 'admin');

  if (routeKey.startsWith('finance/partenaire') || routeKey.startsWith('finance')) {
    if (!isVendreUiEnabled()) return false;
  }
  if (routeKey.startsWith('finance/partenaire')) {
    return allow('finance.partner') || allow('finance.view');
  }
  if (routeKey.startsWith('finance')) {
    return allow('finance.view') || allow('finance.partner');
  }
  if (routeKey.startsWith('evenements/create')) {
    return allow('events.create');
  }
  if (routeKey.startsWith('evenements')) {
    return (
      allow('events.view') ||
      allow('events.manage') ||
      allow('events.create') ||
      allow('home.organizer') ||
      allow('scanner.use')
    );
  }
  if (routeKey.startsWith('invitations') || routeKey.startsWith('statistiques')) {
    return allow('events.view') || allow('events.manage') || allow('home.organizer');
  }
  if (routeKey.startsWith('scanner')) {
    return allow('scanner.use');
  }
  if (routeKey.startsWith('wallet')) {
    return allow('wallet.view');
  }
  if (routeKey.startsWith('explorer')) {
    return allow('wallet.view') || allow('home.participant') || allow('profile.view');
  }
  if (routeKey.startsWith('partenaires')) {
    return allow('partners.manage');
  }

  const perm = ROUTE_PERMISSIONS[routeKey.split('/')[0] ?? ''];
  if (!perm) return true;
  return allow(perm);
}

export function getDefaultHomeRoute(role: AppRole, nav?: NavigationPayload): string {
  const tab = nav?.defaultTab ?? FALLBACK_NAV[role]?.defaultTab ?? 'accueil';
  return `/(tabs)/${tab}`;
}

export function isTabVisible(tabId: string, tabs: NavigationTab[]): boolean {
  return tabs.some((t) => t.id === tabId);
}

/** @deprecated Commissions fusionnées dans Wallet — plus d'onglet dédié */
export function isFinanceTabVisible(_availableRoles: AppRole[]): boolean {
  return false;
}

export function getTabLabel(tabId: string, tabs: NavigationTab[], fallback: string): string {
  return tabs.find((t) => t.id === tabId)?.label ?? fallback;
}

/**
 * Fallback rôle (permissions / defaultHome).
 * La barre d'onglets lit `navigationForExperience`, pas cette fonction.
 */
export function mergeNavigationForRoles(
  availableRoles: AppRole[],
  backendPermissions: string[] = [],
): NavigationPayload {
  if (availableRoles.includes('scanner') && !availableRoles.includes('organisateur') && !availableRoles.includes('admin')) {
    return FALLBACK_NAV.scanner;
  }

  const hasOrganizer = availableRoles.includes('organisateur') || availableRoles.includes('admin');
  const canEvents = backendPermissions.some(
    (p) => p === 'events.view' || p === 'events.create' || p === 'events.manage',
  );

  if (hasOrganizer || canEvents) {
    return { defaultTab: 'accueil', tabs: CANONICAL_TABS };
  }

  const hasPartnerOnly = availableRoles.includes('partenaire') && !hasOrganizer;

  if (hasPartnerOnly) {
    return FALLBACK_NAV.partenaire;
  }

  return FALLBACK_NAV.participant;
}

/** Union des permissions pour tous les rôles disponibles. */
export function mergePermissionKeysForRoles(availableRoles: AppRole[]): string[] {
  const keys = new Set<string>();
  for (const role of availableRoles) {
    for (const perm of ROLE_PERMISSION_KEYS[role] ?? []) {
      keys.add(perm);
    }
  }
  if (keys.size === 0) {
    for (const perm of ROLE_PERMISSION_KEYS.participant) keys.add(perm);
  }
  return [...keys];
}
