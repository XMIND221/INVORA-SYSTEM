/**
 * Permissions opérationnelles terrain — dérivées de invora-role-taxonomy.
 */

import {
  TERRAIN_ROLE_MAPPINGS,
  type HubModuleId,
  type TerrainRoleId,
} from '@/lib/invora-role-taxonomy';
import type { TeamMission } from '@/types/event-team';

export type OperationalRole = TerrainRoleId;

export type { HubModuleId };

export type OperationalRoleDef = {
  id: OperationalRole;
  label: string;
  description: string;
  modules: readonly HubModuleId[];
};

const MODULES_BY_TERRAIN: Record<TerrainRoleId, readonly HubModuleId[]> = {
  organisation: ['overview', 'mes-acces', 'equipe', 'scanner-share', 'statistiques', 'wallet', 'parametres', 'partenaires'],
  scanner: ['scanner-share', 'statistiques'],
  securite: ['scanner-share', 'mes-acces', 'statistiques'],
  presse: ['overview', 'mes-acces'],
  photographe: ['overview', 'equipe'],
  videaste: ['overview', 'equipe'],
  technique: ['equipe', 'scanner-share'],
  partenaire: ['partenaires', 'statistiques'],
  sponsor: ['overview', 'partenaires'],
  benevole: ['equipe', 'scanner-share'],
};

export const OPERATIONAL_ROLES: OperationalRoleDef[] = TERRAIN_ROLE_MAPPINGS.map((m) => ({
  id: m.id,
  label: m.label,
  description: `Mission terrain — ${m.label}`,
  modules: MODULES_BY_TERRAIN[m.id],
}));

const ROLE_MAP = new Map(OPERATIONAL_ROLES.map((r) => [r.id, r]));

export function operationalRoleFromMission(mission: TeamMission | string): OperationalRole {
  const found = TERRAIN_ROLE_MAPPINGS.find((r) => r.teamMission === mission);
  return found?.id ?? 'benevole';
}

export function operationalRoleFromTeamCode(code: string): OperationalRole {
  const found = TERRAIN_ROLE_MAPPINGS.find((r) => r.teamCode === code);
  return found?.id ?? 'benevole';
}

export function modulesForOperationalRole(role: OperationalRole): readonly HubModuleId[] {
  return ROLE_MAP.get(role)?.modules ?? ROLE_MAP.get('benevole')!.modules;
}

export function canAccessHubModule(role: OperationalRole, module: HubModuleId): boolean {
  return modulesForOperationalRole(role).includes(module);
}

export function operationalRoleDef(role: OperationalRole): OperationalRoleDef {
  return ROLE_MAP.get(role) ?? ROLE_MAP.get('benevole')!;
}
