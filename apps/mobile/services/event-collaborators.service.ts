import { env } from '@/lib/env';
import type {
  CollaboratorInviteStatus,
  CollaboratorRoleId,
  EventActivityEntry,
  EventCollaborator,
  EventCollaboratorDraft,
  EventManagementMode,
  EventOperationsConfig,
} from '@/lib/event-management-mode';
import { isCollaboratorRoleId } from '@/lib/event-management-mode';
import { supabase } from '@/lib/supabase';

function buildInviteLink(token: string): string {
  const base = env.appUrl.replace(/\/$/, '');
  return `${base}/public/collaborate?token=${encodeURIComponent(token)}`;
}

function mapCollaborator(row: Record<string, unknown>): EventCollaborator {
  const roleId = String(row.roleId ?? '');
  return {
    id: String(row.id ?? ''),
    displayName: String(row.displayName ?? ''),
    phone: String(row.phone ?? ''),
    whatsapp: String(row.whatsapp ?? row.phone ?? ''),
    email: String(row.email ?? ''),
    roleId: (isCollaboratorRoleId(roleId) ? roleId : 'invitations') as CollaboratorRoleId,
    status: (row.status as CollaboratorInviteStatus) ?? 'pending',
    inviteToken: String(row.inviteToken ?? ''),
    inviteLink: String(row.inviteLink ?? buildInviteLink(String(row.inviteToken ?? ''))),
    invitedAt: String(row.invitedAt ?? new Date().toISOString()),
    respondedAt: row.respondedAt != null ? String(row.respondedAt) : undefined,
    userId: row.userId != null ? String(row.userId) : null,
  };
}

function mapActivity(row: Record<string, unknown>): EventActivityEntry {
  return {
    id: String(row.id ?? ''),
    userName: String(row.userName ?? ''),
    action: String(row.action ?? ''),
    actionKey: row.actionKey != null ? String(row.actionKey) : undefined,
    at: String(row.at ?? new Date().toISOString()),
  };
}

export async function finalizeEventGovernance(input: {
  eventId: string;
  managementMode: EventManagementMode;
  pendingCollaborators: EventCollaboratorDraft[];
}): Promise<void> {
  const collaborators = input.pendingCollaborators.map((c) => ({
    displayName: c.displayName,
    phone: c.phone,
    whatsapp: c.whatsapp,
    email: c.email,
    roleId: c.roleId,
  }));

  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('finalize_event_governance', {
    p_event_id: input.eventId,
    p_management_mode: input.managementMode,
    p_collaborators: collaborators,
  });

  if (error) throw error;
}

export async function loadEventOperations(eventId: string): Promise<EventOperationsConfig | null> {
  let managementMode: EventManagementMode = 'solo';
  let collaborators: EventCollaborator[] = [];

  const { data: listData, error: listError } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_event_collaborators', { p_event_id: eventId });

  if (!listError && listData) {
    const row = listData as Record<string, unknown>;
    managementMode = (row.managementMode as EventManagementMode) ?? 'solo';
    const collabRows = Array.isArray(row.collaborators) ? row.collaborators : [];
    collaborators = collabRows.map((c) => mapCollaborator(c as Record<string, unknown>));
  } else if (listError && String(listError.message).toLowerCase().includes('forbidden')) {
    const dash = await fetchMyCollaboratorDashboard(eventId);
    if (dash.found !== true) return null;
    managementMode = (dash.managementMode as EventManagementMode) ?? 'solo';
  } else if (listError) {
    throw listError;
  }

  let activity: EventActivityEntry[] = [];
  try {
    activity = await listEventActivity(eventId, 100);
  } catch {
    activity = [];
  }

  const { data: eventRow } = await supabase
    .from('events')
    .select('organizer_id, management_mode, updated_at')
    .eq('id', eventId)
    .maybeSingle();

  if (!eventRow) {
    const dash = await fetchMyCollaboratorDashboard(eventId);
    if (dash.found !== true) return null;
    return {
      eventId,
      organizerId: '',
      managementMode: (dash.managementMode as EventManagementMode) ?? managementMode,
      collaborators,
      activity,
      updatedAt: new Date().toISOString(),
    };
  }

  return {
    eventId,
    organizerId: String(eventRow.organizer_id ?? ''),
    managementMode: (eventRow.management_mode as EventManagementMode) ?? managementMode,
    collaborators,
    activity,
    updatedAt: String(eventRow.updated_at ?? new Date().toISOString()),
  };
}

export async function setEventManagementMode(
  eventId: string,
  mode: EventManagementMode,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('set_event_management_mode', {
    p_event_id: eventId,
    p_mode: mode,
  });
  if (error) throw error;
}

export async function inviteEventCollaborator(
  eventId: string,
  draft: Omit<EventCollaboratorDraft, 'id'>,
): Promise<EventCollaborator> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('invite_event_collaborator', {
    p_event_id: eventId,
    p_display_name: draft.displayName,
    p_role_id: draft.roleId,
    p_phone: draft.phone || null,
    p_whatsapp: draft.whatsapp || draft.phone || null,
    p_email: draft.email || null,
  });

  if (error) throw error;
  const result = (data ?? {}) as Record<string, unknown>;
  return mapCollaborator({
    id: result.id,
    displayName: draft.displayName,
    phone: draft.phone,
    whatsapp: draft.whatsapp,
    email: draft.email,
    roleId: draft.roleId,
    status: result.status ?? 'pending',
    inviteToken: result.inviteToken,
    inviteLink: result.inviteLink,
    invitedAt: new Date().toISOString(),
  });
}

export async function updateCollaboratorStatusRpc(
  collaboratorId: string,
  status: CollaboratorInviteStatus,
): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('update_collaborator_status', {
    p_collaborator_id: collaboratorId,
    p_status: status,
  });
  if (error) throw error;
}

export async function resendCollaboratorInviteRpc(
  collaboratorId: string,
): Promise<EventCollaborator | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('resend_collaborator_invite', { p_collaborator_id: collaboratorId });
  if (error) throw error;
  const result = (data ?? {}) as Record<string, unknown>;
  if (!result.id) return null;
  return mapCollaborator(result);
}

export async function activateCollaboratorInvite(token: string): Promise<Record<string, unknown>> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('activate_collaborator_invite', { p_invite_token: token });
  if (error) throw error;
  return (data ?? {}) as Record<string, unknown>;
}

export async function declineCollaboratorInvite(token: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('decline_collaborator_invite', { p_invite_token: token });
  if (error) throw error;
}

export async function fetchMyCollaboratorDashboard(
  eventId?: string,
): Promise<Record<string, unknown>> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_my_collaborator_dashboard', { p_event_id: eventId ?? null });
  if (error) throw error;
  return (data ?? {}) as Record<string, unknown>;
}

export async function appendEventActivity(input: {
  eventId: string;
  actionKey: string;
  actionLabel: string;
  metadata?: Record<string, unknown>;
  actorName?: string;
}): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('append_event_activity', {
    p_event_id: input.eventId,
    p_action_key: input.actionKey,
    p_action_label: input.actionLabel,
    p_metadata: input.metadata ?? {},
    p_actor_name: input.actorName ?? null,
  });
  if (error) throw error;
}

export async function listEventActivity(
  eventId: string,
  limit = 50,
): Promise<EventActivityEntry[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_event_activity', { p_event_id: eventId, p_limit: limit });
  if (error) throw error;
  if (!Array.isArray(data)) return [];
  return data.map((row) => mapActivity(row as Record<string, unknown>));
}

export function formatActivityTimestamp(iso: string): { date: string; time: string } {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return { date: '—', time: '—' };
  const pad = (n: number) => String(n).padStart(2, '0');
  return {
    date: `${pad(d.getDate())}/${pad(d.getMonth() + 1)}/${d.getFullYear()}`,
    time: `${pad(d.getHours())}:${pad(d.getMinutes())}`,
  };
}

/** @deprecated use event-collaborators.service — kept for import compat */
export {
  loadEventOperations,
  appendEventActivity,
  formatActivityTimestamp,
  finalizeEventGovernance,
};
