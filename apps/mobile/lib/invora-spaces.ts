import type { AppRole } from '@/lib/role-capabilities';

/** Espaces visibles — le scanner n'est pas un espace (permission temporaire). */
export type InvoraSpaceId = 'participant' | 'organisateur' | 'partenaire';

export type InvoraSpaceDef = {
  id: InvoraSpaceId;
  title: string;
  description: string;
  icon: 'ticket-outline' | 'calendar-outline' | 'people-outline';
  openRoute: string;
  activateRoute: string;
  backendRole: AppRole;
};

export const INVORA_SPACES: InvoraSpaceDef[] = [
  {
    id: 'participant',
    title: 'Participant',
    description: 'Billets, invitations et accès.',
    icon: 'ticket-outline',
    openRoute: '/(tabs)/wallet',
    activateRoute: '/(tabs)/wallet',
    backendRole: 'participant',
  },
  {
    id: 'organisateur',
    title: 'Organisateur',
    description: 'Créez et gérez vos expériences.',
    icon: 'calendar-outline',
    openRoute: '/(tabs)/evenements',
    activateRoute: '/(tabs)/evenements/create/universe',
    backendRole: 'organisateur',
  },
  {
    id: 'partenaire',
    title: 'Programme Partenaire',
    description: 'Commissions sur INVITER et VENDRE — activation sur demande.',
    icon: 'people-outline',
    openRoute: '/(tabs)/finance/partenaire',
    activateRoute: '/public/partner',
    backendRole: 'partenaire',
  },
];

/** Permissions par rôle (miroir seed SQL role_permissions). */
export const ROLE_PERMISSION_KEYS: Record<AppRole, string[]> = {
  participant: ['wallet.view', 'profile.view', 'home.participant'],
  organisateur: [
    'wallet.view',
    'profile.view',
    'home.organizer',
    'events.view',
    'events.create',
    'events.manage',
    'scanner.use',
    'finance.view',
    'partners.manage',
    'analytics.view',
  ],
  partenaire: ['wallet.view', 'profile.view', 'home.partner', 'finance.partner', 'analytics.view'],
  scanner: ['profile.view', 'home.scanner', 'scanner.use'],
  admin: [
    'wallet.view',
    'profile.view',
    'home.admin',
    'events.view',
    'events.create',
    'events.manage',
    'scanner.use',
    'finance.view',
    'finance.partner',
    'partners.manage',
    'analytics.view',
    'admin.audit',
    'admin.global',
  ],
};

export function isSpaceActivated(
  spaceId: InvoraSpaceId,
  availableRoles: AppRole[],
  primaryRole: AppRole,
): boolean {
  if (spaceId === 'participant') return true;
  const role = INVORA_SPACES.find((s) => s.id === spaceId)?.backendRole;
  if (!role) return false;
  return availableRoles.includes(role) || primaryRole === role;
}

export function spaceRolesForNavigation(availableRoles: AppRole[]): AppRole[] {
  const set = new Set<AppRole>(['participant']);
  for (const r of availableRoles) {
    if (r !== 'scanner') set.add(r);
  }
  return [...set];
}
