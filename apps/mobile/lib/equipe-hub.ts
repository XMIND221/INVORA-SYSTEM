import { activeTeamRoles, type AccessTypeItem } from '@/lib/access-types';
import { accessRoleMeta } from '@/lib/access-role-meta';
import type { TeamMemberRow, TeamMission } from '@/types/event-team';

export type EquipeBadgeRow = {
  code: string;
  label: string;
  accent: string;
  configured: number;
  registered: number;
  defaultMission?: TeamMission;
};

const MISSION_FOR_BADGE: Partial<Record<string, TeamMission>> = {
  scanner: 'scanner',
  security: 'securite',
  reception: 'accueil',
  organization: 'coordination',
  photographer: 'media',
  videographer: 'media',
  technician: 'logistique',
  volunteer: 'logistique',
  partner: 'partenaire',
  sponsor: 'partenaire',
};

function memberMatchesBadge(member: TeamMemberRow, code: string): boolean {
  if (member.teamCode?.toLowerCase() === code) return true;
  const mission = MISSION_FOR_BADGE[code];
  return mission != null && member.mission === mission;
}

export function equipeBadgeRows(
  roles: AccessTypeItem[],
  members: TeamMemberRow[] = [],
): EquipeBadgeRow[] {
  const configured = activeTeamRoles(roles);
  const seen = new Set<string>();

  const rows = configured.map((role) => {
    seen.add(role.code);
    const meta = accessRoleMeta(role.code);
    const registered = members.filter((m) => memberMatchesBadge(m, role.code)).length;
    return {
      code: role.code,
      label: role.label,
      accent: meta.accent,
      configured: role.quantity,
      registered,
      defaultMission: MISSION_FOR_BADGE[role.code],
    };
  });

  for (const member of members) {
    if (member.memberStatus !== 'active' && member.memberStatus !== 'invited') continue;
    const code =
      Object.entries(MISSION_FOR_BADGE).find(([, mission]) => mission === member.mission)?.[0] ??
      member.teamCode ??
      member.mission;
    if (!code || seen.has(code)) continue;
    seen.add(code);
    const meta = accessRoleMeta(code);
    rows.push({
      code,
      label: member.missionLabel || member.teamLabel || meta.label || code,
      accent: meta.accent,
      configured: 0,
      registered: members.filter((m) => memberMatchesBadge(m, code)).length,
      defaultMission: member.mission,
    });
  }

  return rows;
}

export function equipeTotals(rows: EquipeBadgeRow[], members: TeamMemberRow[]) {
  const configured = rows.reduce((sum, row) => sum + row.configured, 0);
  const registered = members.filter(
    (m) => m.memberStatus === 'active' || m.memberStatus === 'invited',
  ).length;
  return { configured, registered, badgeTypes: rows.length };
}
