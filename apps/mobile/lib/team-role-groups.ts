/** Regroupement & packs rapides — badges équipe */

import { TEAM_BADGE_CODES } from '@/lib/invora-supports';

export type TeamRoleGroup = {
  id: string;
  label: string;
  hint: string;
  codes: string[];
};

export const TEAM_ROLE_GROUPS: TeamRoleGroup[] = [
  {
    id: 'ops',
    label: 'Opérations',
    hint: 'Organisation, scan et sécurité',
    codes: ['organization', 'scanner', 'security'],
  },
  {
    id: 'media',
    label: 'Médias',
    hint: 'Presse, photo et captation',
    codes: ['press', 'photographer', 'videographer'],
  },
  {
    id: 'partners',
    label: 'Partenaires & terrain',
    hint: 'Technique, sponsors et bénévoles',
    codes: ['technician', 'partner', 'sponsor', 'volunteer'],
  },
];

export type TeamQuickPack = {
  id: string;
  label: string;
  subtitle: string;
  quantities: Record<string, number>;
};

export const TEAM_QUICK_PACKS: TeamQuickPack[] = [
  {
    id: 'day',
    label: 'Jour J',
    subtitle: 'Organisation · Scanner · Sécurité',
    quantities: { organization: 4, scanner: 3, security: 4 },
  },
  {
    id: 'media',
    label: 'Médias',
    subtitle: 'Presse · Photo · Vidéo',
    quantities: { press: 2, photographer: 2, videographer: 1 },
  },
  {
    id: 'full',
    label: 'Complet',
    subtitle: 'Tous les badges équipe',
    quantities: Object.fromEntries(TEAM_BADGE_CODES.map((code) => [code, 2])),
  },
];
