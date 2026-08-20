import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { AppRole } from '@/lib/role-capabilities';

/** Espaces visibles — le scanner n'est pas un espace (permission temporaire). */
export type InvoraSpaceId = 'participant' | 'organisateur' | 'partenaire';

export type InvoraSpaceDef = {
  id: InvoraSpaceId;
  title: string;
  description: string;
  icon: InvoraIconName;
  openRoute: string;
  activateRoute: string;
  backendRole: AppRole;
  /** Grille commissions non figée — ne pas activer l'espace. */
  comingSoon?: boolean;
};

export const INVORA_SPACES: InvoraSpaceDef[] = [
  {
    id: 'participant',
    title: 'Visiteur',
    description: 'Découvrir, acheter des billets, conserver vos Pass INVORA.',
    icon: 'ticket',
    openRoute: '/(tabs)/accueil',
    activateRoute: '/(tabs)/accueil',
    backendRole: 'participant',
  },
  {
    id: 'organisateur',
    title: 'Organisateur',
    description: 'Événements privés (invitations) — la vitrine publique est l’espace établissement.',
    icon: 'calendar',
    openRoute: '/(tabs)/accueil',
    activateRoute: '/(tabs)/evenements/create/category',
    backendRole: 'organisateur',
  },
  {
    id: 'partenaire',
    title: 'Programme Partenaire',
    description: 'Bientôt — grilles de commission encore en attente.',
    icon: 'people',
    openRoute: '/(tabs)/finance/partenaire',
    activateRoute: '/public/partner',
    backendRole: 'partenaire',
    comingSoon: true,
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
