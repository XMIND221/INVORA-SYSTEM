import type { InvoraIconName } from '@/lib/invora-icon-registry';
import type { ScannerAccessLevel } from '@/types/event-scanner';
import type { ScannerGateCode } from '@invora-types/scanner';

/** Rôles terrain Jour J — distincts des types de billets. */
export type TerrainScannerRole =
  | 'accueil'
  | 'vip'
  | 'presse'
  | 'staff'
  | 'securite'
  | 'backstage'
  | 'organisation';

export type TerrainScannerRoleDef = {
  id: TerrainScannerRole;
  label: string;
  headline: string;
  description: string;
  tip: string;
  scanLevel: ScannerAccessLevel;
  defaultGate: ScannerGateCode;
  permissions: string[];
  allowedAccessTypes: string[];
  accent: string;
  icon: InvoraIconName;
};

export const TERRAIN_SCANNER_ROLES: TerrainScannerRoleDef[] = [
  {
    id: 'accueil',
    label: 'Accueil',
    headline: 'Poste scanner · Accueil',
    description: 'Point d\'entrée principal — oriente et valide le grand public.',
    tip: 'Scannez billets Standard et invitations à la porte principale.',
    scanLevel: 'standard',
    defaultGate: 'main',
    permissions: ['scan.standard', 'scan.invitation', 'gate.main'],
    allowedAccessTypes: ['Standard', 'Invité', 'Famille'],
    accent: '#06B6D4',
    icon: 'log-in',
  },
  {
    id: 'vip',
    label: 'VIP',
    headline: 'Poste scanner · VIP',
    description: 'Entrée VIP — placement prioritaire et espaces premium.',
    tip: 'Valide VIP, VVIP et Standard si autorisé à l\'entrée VIP.',
    scanLevel: 'vip',
    defaultGate: 'vip',
    permissions: ['scan.vip', 'scan.vvip', 'scan.standard', 'gate.vip', 'gate.main'],
    allowedAccessTypes: ['VIP', 'VVIP', 'Standard'],
    accent: '#D4AF37',
    icon: 'star',
  },
  {
    id: 'presse',
    label: 'Presse',
    headline: 'Poste scanner · Presse',
    description: 'Zone presse et médias — accréditations uniquement.',
    tip: 'Placez ce scanner à l\'entrée presse / media desk.',
    scanLevel: 'all_zones',
    defaultGate: 'press',
    permissions: ['scan.press', 'scan.media', 'gate.press'],
    allowedAccessTypes: ['Presse', 'Média', 'Partenaire média'],
    accent: '#0EA5E9',
    icon: 'newspaper',
  },
  {
    id: 'staff',
    label: 'Staff',
    headline: 'Poste scanner · Staff',
    description: 'Contrôle badges staff, bénévoles et équipe terrain.',
    tip: 'Ne valide pas les billets publics — staff et badges opérationnels.',
    scanLevel: 'staff',
    defaultGate: 'staff',
    permissions: ['scan.staff', 'scan.volunteer', 'gate.staff', 'gate.main'],
    allowedAccessTypes: ['Staff', 'Bénévole', 'Équipe'],
    accent: '#8B5CF6',
    icon: 'briefcase',
  },
  {
    id: 'securite',
    label: 'Sécurité',
    headline: 'Poste scanner · Sécurité',
    description: 'Supervision toutes portes — refus et incidents.',
    tip: 'Accès étendu pour agents sécurité — toutes zones.',
    scanLevel: 'all_zones',
    defaultGate: 'main',
    permissions: ['scan.all', 'gate.all', 'incident.report', 'device.revoke'],
    allowedAccessTypes: ['Tous types', 'Contrôle renforcé'],
    accent: '#EF4444',
    icon: 'shield',
  },
  {
    id: 'backstage',
    label: 'Backstage',
    headline: 'Poste scanner · Backstage',
    description: 'Zone artistes, technique et coulisses.',
    tip: 'Scanner à placer à l\'entrée backstage uniquement.',
    scanLevel: 'backstage',
    defaultGate: 'backstage',
    permissions: ['scan.backstage', 'scan.artist', 'gate.backstage'],
    allowedAccessTypes: ['Backstage', 'Artiste', 'Technique'],
    accent: '#F97316',
    icon: 'musical-notes',
  },
  {
    id: 'organisation',
    label: 'Organisation',
    headline: 'Poste scanner · Organisation',
    description: 'Vue complète — chef d\'équipe et organisation.',
    tip: 'Toutes portes · supervision globale du contrôle d\'accès.',
    scanLevel: 'all_zones',
    defaultGate: 'main',
    permissions: ['scan.all', 'gate.all', 'codes.manage', 'live.dashboard'],
    allowedAccessTypes: ['Tous types', 'Supervision'],
    accent: '#22C55E',
    icon: 'grid',
  },
];

const ROLE_MAP = new Map(TERRAIN_SCANNER_ROLES.map((r) => [r.id, r]));

export const TERRAIN_ROLE_LABEL_PREFIX = 'terrain:';

export function terrainScannerRole(id: TerrainScannerRole): TerrainScannerRoleDef {
  return ROLE_MAP.get(id)!;
}

export function isTerrainScannerRole(value: string): value is TerrainScannerRole {
  return ROLE_MAP.has(value as TerrainScannerRole);
}

export function terrainRoleStorageLabel(role: TerrainScannerRole): string {
  return `${TERRAIN_ROLE_LABEL_PREFIX}${role}`;
}

export function parseTerrainRoleFromLabel(
  label: string,
  scanLevel?: ScannerAccessLevel,
): TerrainScannerRole {
  if (label.startsWith(TERRAIN_ROLE_LABEL_PREFIX)) {
    const id = label.slice(TERRAIN_ROLE_LABEL_PREFIX.length).split('|')[0];
    if (id === 'falcon') return 'securite';
    if (isTerrainScannerRole(id)) return id;
  }
  if (/falcon/i.test(label)) return 'securite';
  for (const role of TERRAIN_SCANNER_ROLES) {
    if (label.toLowerCase().includes(role.label.toLowerCase())) return role.id;
  }
  return defaultTerrainForScanLevel(scanLevel ?? 'standard');
}

export function defaultTerrainForScanLevel(level: ScannerAccessLevel): TerrainScannerRole {
  switch (level) {
    case 'vip':
      return 'vip';
    case 'staff':
      return 'staff';
    case 'backstage':
      return 'backstage';
    case 'all_zones':
      return 'organisation';
    default:
      return 'accueil';
  }
}

export function permissionsForTerrainRole(role: TerrainScannerRole): string[] {
  return terrainScannerRole(role).permissions;
}

export function gateLabel(code: ScannerGateCode): string {
  const labels: Record<ScannerGateCode, string> = {
    main: 'Entrée principale',
    vip: 'Entrée VIP',
    backstage: 'Backstage',
    press: 'Presse',
    staff: 'Staff',
    corporate: 'Corporate',
  };
  return labels[code] ?? code;
}

/** Jour J Équipe terrain = Sécurité uniquement (types d’accès = variantes UI). */
export const JOUR_J_TEAM_ROLES: TerrainScannerRole[] = ['securite'];

export const JOUR_J_STEPS = [
  { id: 'prepare' as const, label: 'Préparer', hint: 'Checklist opérationnelle' },
  { id: 'equip' as const, label: 'Équiper', hint: 'Codes par rôle terrain' },
  { id: 'live' as const, label: 'Live', hint: 'Centre de contrôle' },
];

export type JourJCockpitStep = (typeof JOUR_J_STEPS)[number]['id'];
