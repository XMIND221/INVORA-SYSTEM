import { supabase } from '@/lib/supabase';
import type {
  MyTeamDashboard,
  TeamAnnouncement,
  TeamAnnouncementPriority,
  TeamAttendanceAction,
  TeamDashboard,
  TeamInviteResult,
  TeamMemberRow,
  TeamMission,
  TeamOrgSection,
  TeamShift,
} from '@/types/event-team';

function mapMember(row: Record<string, unknown>): TeamMemberRow {
  const next = row.nextShift as Record<string, unknown> | null | undefined;
  return {
    id: String(row.id ?? ''),
    staffId: String(row.staffId ?? ''),
    displayName: row.displayName != null ? String(row.displayName) : null,
    email: row.email != null ? String(row.email) : null,
    phone: row.phone != null ? String(row.phone) : null,
    userId: row.userId != null ? String(row.userId) : null,
    mission: (row.mission as TeamMission) ?? 'accueil',
    missionLabel: String(row.missionLabel ?? '—'),
    teamCode: row.teamCode != null ? String(row.teamCode) : null,
    teamLabel: row.teamLabel != null ? String(row.teamLabel) : null,
    memberStatus: (row.memberStatus as TeamMemberRow['memberStatus']) ?? 'invited',
    zoneAccess: Array.isArray(row.zoneAccess) ? row.zoneAccess.map(String) : [],
    supervisorId: row.supervisorId != null ? String(row.supervisorId) : null,
    lastSeenAt: row.lastSeenAt != null ? String(row.lastSeenAt) : null,
    activatedAt: row.activatedAt != null ? String(row.activatedAt) : null,
    permissions: Array.isArray(row.permissions) ? row.permissions.map(String) : [],
    badgeReference: row.badgeReference != null ? String(row.badgeReference) : null,
    inviteLink: row.inviteLink != null ? String(row.inviteLink) : null,
    inviteCode: row.inviteCode != null ? String(row.inviteCode) : null,
    nextShift: next
      ? {
          startsAt: String(next.startsAt ?? ''),
          endsAt: String(next.endsAt ?? ''),
          postLabel: String(next.postLabel ?? ''),
        }
      : null,
  };
}

function mapAnnouncement(row: Record<string, unknown>): TeamAnnouncement {
  return {
    id: String(row.id ?? ''),
    title: String(row.title ?? ''),
    body: String(row.body ?? ''),
    priority: (row.priority as TeamAnnouncementPriority) ?? 'normal',
    publishedAt: String(row.publishedAt ?? ''),
    targetMissions: Array.isArray(row.targetMissions)
      ? (row.targetMissions as TeamMission[])
      : undefined,
    targetTeamCodes: Array.isArray(row.targetTeamCodes)
      ? row.targetTeamCodes.map(String)
      : undefined,
  };
}

function mapShift(row: Record<string, unknown>): TeamShift {
  return {
    id: String(row.id ?? ''),
    memberId: String(row.memberId ?? ''),
    postLabel: String(row.postLabel ?? ''),
    zoneCode: row.zoneCode != null ? String(row.zoneCode) : null,
    supervisorId: row.supervisorId != null ? String(row.supervisorId) : null,
    startsAt: String(row.startsAt ?? ''),
    endsAt: String(row.endsAt ?? ''),
    holderName: row.holderName != null ? String(row.holderName) : null,
    mission: (row.mission as TeamMission) ?? 'accueil',
  };
}

const EMPTY_TEAM_DASHBOARD: TeamDashboard = {
  totalStaff: 0,
  present: 0,
  onBreak: 0,
  absent: 0,
  late: 0,
  activeScanners: 0,
  orgChart: [],
  recentAnnouncements: [],
  scannerDashboard: {},
};

export async function fetchTeamDashboard(eventId: string): Promise<TeamDashboard> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_event_team_dashboard', { p_event_id: eventId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  const org = Array.isArray(row.orgChart) ? row.orgChart : [];
  const announcements = Array.isArray(row.recentAnnouncements) ? row.recentAnnouncements : [];

  return {
    totalStaff: Number(row.totalStaff ?? 0),
    present: Number(row.present ?? 0),
    onBreak: Number(row.onBreak ?? 0),
    absent: Number(row.absent ?? 0),
    late: Number(row.late ?? 0),
    activeScanners: Number(row.activeScanners ?? 0),
    orgChart: org.map((s) => {
      const item = s as Record<string, unknown>;
      return {
        teamCode: String(item.teamCode ?? ''),
        label: String(item.label ?? ''),
        sortOrder: Number(item.sortOrder ?? 0),
        memberCount: Number(item.memberCount ?? 0),
        presentCount: Number(item.presentCount ?? 0),
      } satisfies TeamOrgSection;
    }),
    recentAnnouncements: announcements.map((a) => mapAnnouncement(a as Record<string, unknown>)),
    scannerDashboard: (row.scannerDashboard ?? {}) as Record<string, unknown>,
  };
}

/** Ne bloque pas l'écran Équipe si la RPC n'est pas déployée. */
export async function fetchTeamDashboardSafe(eventId: string): Promise<TeamDashboard> {
  try {
    return await fetchTeamDashboard(eventId);
  } catch {
    return EMPTY_TEAM_DASHBOARD;
  }
}

export async function fetchTeamHubSummary(eventId: string): Promise<{
  totalStaff: number;
  present: number;
  absent: number;
  activeScanners: number;
}> {
  const dash = await fetchTeamDashboardSafe(eventId);
  return {
    totalStaff: dash.totalStaff,
    present: dash.present,
    absent: dash.absent,
    activeScanners: dash.activeScanners,
  };
}

export async function listTeamMembers(eventId: string): Promise<TeamMemberRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_team_members', { p_event_id: eventId });

  if (error) throw error;
  const rows = Array.isArray(data) ? data : [];
  return rows.map((r) => mapMember(r as Record<string, unknown>));
}

export async function listTeamMembersSafe(eventId: string): Promise<TeamMemberRow[]> {
  try {
    return await listTeamMembers(eventId);
  } catch {
    return [];
  }
}

export async function inviteTeamMember(input: {
  eventId: string;
  mission?: TeamMission;
  displayName?: string;
  phone?: string;
  email?: string;
}): Promise<TeamInviteResult> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('invite_team_member', {
    p_event_id: input.eventId,
    p_mission: input.mission ?? 'accueil',
    p_display_name: input.displayName ?? null,
    p_phone: input.phone ?? null,
    p_email: input.email ?? null,
  });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    memberId: String(row.memberId ?? ''),
    staffId: String(row.staffId ?? ''),
    inviteId: String(row.inviteId ?? ''),
    inviteCode: String(row.inviteCode ?? ''),
    inviteToken: String(row.inviteToken ?? ''),
    inviteLink: String(row.inviteLink ?? ''),
    badgeReference: String(row.badgeReference ?? ''),
    mission: (row.mission as TeamMission) ?? 'accueil',
    missionLabel: String(row.missionLabel ?? ''),
    zoneAccess: Array.isArray(row.zoneAccess) ? row.zoneAccess.map(String) : [],
  };
}

export async function activateTeamInvite(token: string, deviceId?: string): Promise<Record<string, unknown>> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('activate_team_invite', {
    p_invite_token: token,
    p_device_id: deviceId ?? null,
  });

  if (error) throw error;
  return (data ?? {}) as Record<string, unknown>;
}

export async function reassignTeamMember(input: {
  memberId: string;
  mission?: TeamMission;
  teamCode?: string;
}): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reassign_team_member', {
    p_member_id: input.memberId,
    p_mission: input.mission ?? null,
    p_team_code: input.teamCode ?? null,
  });

  if (error) throw error;
}

export async function deactivateTeamMember(memberId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('deactivate_team_member', { p_member_id: memberId });

  if (error) throw error;
}

export async function createTeamAnnouncement(input: {
  eventId: string;
  title: string;
  body: string;
  priority?: TeamAnnouncementPriority;
}): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('create_team_announcement', {
    p_event_id: input.eventId,
    p_title: input.title,
    p_body: input.body,
    p_priority: input.priority ?? 'normal',
  });

  if (error) throw error;
}

export async function listTeamAnnouncements(eventId: string): Promise<TeamAnnouncement[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_team_announcements', { p_event_id: eventId });

  if (error) throw error;
  const rows = Array.isArray(data) ? data : [];
  return rows.map((r) => mapAnnouncement(r as Record<string, unknown>));
}

export async function listTeamAnnouncementsSafe(eventId: string): Promise<TeamAnnouncement[]> {
  try {
    return await listTeamAnnouncements(eventId);
  } catch {
    return [];
  }
}

export async function listTeamShifts(eventId: string): Promise<TeamShift[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_team_shifts', { p_event_id: eventId });

  if (error) throw error;
  const rows = Array.isArray(data) ? data : [];
  return rows.map((r) => mapShift(r as Record<string, unknown>));
}

export async function recordTeamAttendance(input: {
  memberId: string;
  action: TeamAttendanceAction;
}): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('record_team_attendance', {
    p_member_id: input.memberId,
    p_action: input.action,
  });

  if (error) throw error;
}

export async function fetchMyTeamDashboard(eventId: string): Promise<MyTeamDashboard> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_my_team_dashboard', { p_event_id: eventId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  if (!row.found) return { found: false };

  const badge = row.badge as Record<string, unknown> | null | undefined;
  const shifts = Array.isArray(row.shifts) ? row.shifts : [];
  const announcements = Array.isArray(row.announcements) ? row.announcements : [];
  const attendance = Array.isArray(row.attendance) ? row.attendance : [];

  return {
    found: true,
    memberId: String(row.memberId ?? ''),
    displayName: row.displayName != null ? String(row.displayName) : undefined,
    mission: row.mission as TeamMission | undefined,
    missionLabel: row.missionLabel != null ? String(row.missionLabel) : undefined,
    memberStatus: row.memberStatus as MyTeamDashboard['memberStatus'],
    zoneAccess: Array.isArray(row.zoneAccess) ? row.zoneAccess.map(String) : [],
    permissions: Array.isArray(row.permissions) ? row.permissions.map(String) : [],
    badge: badge
      ? {
          reference: String(badge.reference ?? ''),
          qrPayload: String(badge.qrPayload ?? ''),
          missionLabel: String(badge.missionLabel ?? ''),
          zoneLabel: badge.zoneLabel != null ? String(badge.zoneLabel) : null,
        }
      : undefined,
    shifts: shifts.map((s) => mapShift(s as Record<string, unknown>)),
    announcements: announcements.map((a) => mapAnnouncement(a as Record<string, unknown>)),
    attendance: attendance.map((a) => {
      const item = a as Record<string, unknown>;
      return {
        id: String(item.id ?? ''),
        action: item.action as TeamAttendanceAction,
        at: String(item.at ?? ''),
      };
    }),
  };
}
