export type AppRole = 'organisateur' | 'participant' | 'partenaire' | 'scanner' | 'admin';

type Caps = {
  canCreateExperience: boolean;
  canViewAnalytics: boolean;
  canScan: boolean;
  canManagePartners: boolean;
  canViewFinance: boolean;
  canViewPartnerFinance: boolean;
};

const PERM_MAP: Record<string, Partial<Caps>> = {
  'events.create': { canCreateExperience: true },
  'events.manage': { canCreateExperience: true, canViewAnalytics: true },
  'events.view': { canViewAnalytics: true },
  'analytics.view': { canViewAnalytics: true },
  'scanner.use': { canScan: true },
  'partners.manage': { canManagePartners: true },
  'finance.view': { canViewFinance: true, canViewAnalytics: true },
  'finance.partner': { canViewPartnerFinance: true, canViewAnalytics: true },
};

export const ROLE_CAPS: Record<AppRole, Caps> = {
  organisateur: {
    canCreateExperience: true,
    canViewAnalytics: true,
    canScan: false,
    canManagePartners: true,
    canViewFinance: true,
    canViewPartnerFinance: false,
  },
  participant: {
    canCreateExperience: false,
    canViewAnalytics: false,
    canScan: false,
    canManagePartners: false,
    canViewFinance: false,
    canViewPartnerFinance: false,
  },
  partenaire: {
    canCreateExperience: false,
    canViewAnalytics: true,
    canScan: false,
    canManagePartners: false,
    canViewFinance: false,
    canViewPartnerFinance: true,
  },
  scanner: {
    canCreateExperience: false,
    canViewAnalytics: false,
    canScan: true,
    canManagePartners: false,
    canViewFinance: false,
    canViewPartnerFinance: false,
  },
  admin: {
    canCreateExperience: true,
    canViewAnalytics: true,
    canScan: true,
    canManagePartners: true,
    canViewFinance: true,
    canViewPartnerFinance: true,
  },
};

export function capsFromPermissions(permissions: string[], role: AppRole): Caps {
  const base = { ...ROLE_CAPS[role] };
  for (const perm of permissions) {
    const patch = PERM_MAP[perm];
    if (patch) Object.assign(base, patch);
  }
  if (role === 'admin') return ROLE_CAPS.admin;
  return base;
}

export const ROLE_LABELS: Record<AppRole, string> = {
  participant: 'Participant',
  organisateur: 'Organisateur',
  scanner: 'Scanner',
  partenaire: 'Partenaire',
  admin: 'Admin',
};
