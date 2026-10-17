/**
 * Source unique — 3 niveaux INVORA (Gouvernance / Terrain / Participants).
 * @see ROLES.md
 */

import type { TeamMission } from '@/types/event-team';
import type { TerrainScannerRole } from '@/lib/scanner-terrain-roles';
import { isVendreUiEnabled } from '@/lib/invora-v1';

/** Niveau 1 — Gouvernance back-office */
export type GovernanceProfile = 'administrator' | 'collaborator';

export type CollaboratorRoleId =
  | 'invitations'
  | 'billetterie'
  | 'communication'
  | 'jour_j'
  | 'equipe';

/** Niveau 2 — Personnel terrain (10 rôles vision) */
export type TerrainRoleId =
  | 'organisation'
  | 'scanner'
  | 'securite'
  | 'presse'
  | 'photographe'
  | 'videaste'
  | 'technique'
  | 'partenaire'
  | 'sponsor'
  | 'benevole';

/** Modules hub accessibles */
export type HubModuleId =
  | 'overview'
  | 'mes-acces'
  | 'invitations'
  | 'invites'
  | 'pass-digitaux'
  | 'billets'
  | 'wallet'
  | 'studio'
  | 'supports'
  | 'scanner-share'
  | 'equipe'
  | 'statistiques'
  | 'activite'
  | 'collaborateurs'
  | 'parametres'
  | 'partenaires'
  | 'vorax'
  | 'plan-de-salle';

export type TerrainRoleMapping = {
  id: TerrainRoleId;
  label: string;
  teamCode: string;
  teamMission: TeamMission;
  scannerRole?: TerrainScannerRole;
};

export const TERRAIN_ROLE_MAPPINGS: TerrainRoleMapping[] = [
  { id: 'organisation', label: 'Organisation', teamCode: 'organization', teamMission: 'coordination', scannerRole: 'organisation' },
  { id: 'scanner', label: 'Scanner', teamCode: 'scanner', teamMission: 'scanner', scannerRole: 'accueil' },
  { id: 'securite', label: 'Sécurité', teamCode: 'security', teamMission: 'securite', scannerRole: 'securite' },
  { id: 'presse', label: 'Presse', teamCode: 'press', teamMission: 'media', scannerRole: 'presse' },
  { id: 'photographe', label: 'Photographe', teamCode: 'photographer', teamMission: 'media' },
  { id: 'videaste', label: 'Vidéaste', teamCode: 'videographer', teamMission: 'media' },
  { id: 'technique', label: 'Technique', teamCode: 'technician', teamMission: 'logistique', scannerRole: 'backstage' },
  { id: 'partenaire', label: 'Partenaire', teamCode: 'partner', teamMission: 'partenaire' },
  { id: 'sponsor', label: 'Sponsor', teamCode: 'sponsor', teamMission: 'partenaire' },
  { id: 'benevole', label: 'Bénévole', teamCode: 'volunteer', teamMission: 'accueil', scannerRole: 'staff' },
];

export type CollaboratorRoleDef = {
  id: CollaboratorRoleId;
  label: string;
  shortLabel: string;
  description: string;
  hubModules: readonly HubModuleId[];
};

/** Matrice permissions collaborateurs — alignée vision produit */
export const COLLABORATOR_ROLE_DEFS: CollaboratorRoleDef[] = [
  {
    id: 'invitations',
    label: 'Responsable Invitations',
    shortLabel: 'Invitations',
    description: 'Invités, listes et distribution des accès.',
    hubModules: ['mes-acces', 'invitations', 'invites', 'pass-digitaux'],
  },
  {
    id: 'billetterie',
    label: 'Responsable Billetterie',
    shortLabel: 'Billetterie',
    description: 'Types de billets, stock et ventes.',
    hubModules: ['billets', 'wallet', 'statistiques'],
  },
  {
    id: 'communication',
    label: 'Responsable Communication',
    shortLabel: 'Communication',
    description: 'Carte officielle, supports et promotion.',
    hubModules: ['studio', 'supports'],
  },
  {
    id: 'jour_j',
    label: 'Responsable Jour J',
    shortLabel: 'Jour J',
    description: 'Scanners, contrôle des entrées et live ops.',
    hubModules: ['scanner-share', 'statistiques'],
  },
  {
    id: 'equipe',
    label: 'Responsable Équipe',
    shortLabel: 'Équipe',
    description: 'Staff terrain, badges et présence.',
    hubModules: ['equipe'],
  },
];

/** Rôles collaborateurs réservés à l'univers VENDRE (hors V1 INVITER). */
export const VENDRE_ONLY_COLLABORATOR_ROLE_IDS: readonly CollaboratorRoleId[] = ['billetterie'];

export function collaboratorRoleDefsForProduct(): CollaboratorRoleDef[] {
  if (isVendreUiEnabled()) return COLLABORATOR_ROLE_DEFS;
  return COLLABORATOR_ROLE_DEFS.filter((r) => !VENDRE_ONLY_COLLABORATOR_ROLE_IDS.includes(r.id));
}

const COLLAB_MAP = new Map(COLLABORATOR_ROLE_DEFS.map((r) => [r.id, r]));
const TERRAIN_MAP = new Map(TERRAIN_ROLE_MAPPINGS.map((r) => [r.id, r]));

export function hubModulesForCollaboratorRole(roleId: CollaboratorRoleId): readonly HubModuleId[] {
  return COLLAB_MAP.get(roleId)?.hubModules ?? [];
}

export function collaboratorRoleLabel(roleId: CollaboratorRoleId): string {
  return COLLAB_MAP.get(roleId)?.label ?? roleId;
}

export function collaboratorRoleShortLabel(roleId: CollaboratorRoleId): string {
  return COLLAB_MAP.get(roleId)?.shortLabel ?? roleId;
}

export function terrainRoleFromTeamCode(code: string): TerrainRoleMapping | undefined {
  return TERRAIN_ROLE_MAPPINGS.find((r) => r.teamCode === code);
}

export function terrainRoleFromMission(mission: TeamMission): TerrainRoleMapping | undefined {
  return TERRAIN_ROLE_MAPPINGS.find((r) => r.teamMission === mission);
}

export function canCollaboratorAccessModule(roleId: CollaboratorRoleId, module: HubModuleId): boolean {
  return hubModulesForCollaboratorRole(roleId).includes(module);
}

/** Admin = accès total hub (sauf paramètres sensibles si besoin futur) */
export const ADMINISTRATOR_HUB_MODULES: readonly HubModuleId[] = [
  'overview',
  'mes-acces',
  'invitations',
  'invites',
  'pass-digitaux',
  'billets',
  'wallet',
  'studio',
  'supports',
  'scanner-share',
  'equipe',
  'statistiques',
  'activite',
  'collaborateurs',
  'parametres',
  'partenaires',
  'vorax',
  'plan-de-salle',
];

export function canAdministratorAccessModule(module: HubModuleId): boolean {
  return ADMINISTRATOR_HUB_MODULES.includes(module);
}
