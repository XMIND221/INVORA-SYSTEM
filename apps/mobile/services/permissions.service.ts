import { supabase } from '@/lib/supabase';
import type { HubModuleId } from '@/lib/invora-role-taxonomy';
import type { AppRole } from '@/lib/role-capabilities';

export type EventCollaboratorGrant = {
  eventId: string;
  roleId: string;
  status: string;
  eventTitle?: string;
  hubModules: HubModuleId[];
};

export type UserPermissionsPayload = {
  userId: string;
  primaryRole: AppRole;
  activeRole: AppRole;
  availableRoles: AppRole[];
  permissions: string[];
  eventRoles: { eventId: string; role: string; eventTitle?: string }[];
  eventCollaborators: EventCollaboratorGrant[];
};

export type NavigationTab = {
  id: string;
  label: string;
  icon: string;
  order: number;
};

export type NavigationPayload = {
  defaultTab: string;
  tabs: NavigationTab[];
};

function readRole(value: unknown): AppRole {
  const r = String(value ?? 'participant');
  if (r === 'organisateur' || r === 'participant' || r === 'partenaire' || r === 'scanner' || r === 'admin') {
    return r;
  }
  return 'participant';
}

export async function fetchUserPermissions(userId: string): Promise<UserPermissionsPayload> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_user_permissions', { p_user_id: userId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;

  const available = Array.isArray(row.availableRoles)
    ? (row.availableRoles as unknown[]).map(readRole)
    : [];

  const permissions = Array.isArray(row.permissions)
    ? (row.permissions as unknown[]).map(String)
    : [];

  const eventRoles = Array.isArray(row.eventRoles)
    ? (row.eventRoles as Record<string, unknown>[]).map((er) => ({
        eventId: String(er.eventId ?? er.event_id ?? ''),
        role: String(er.role ?? ''),
        eventTitle: er.eventTitle != null ? String(er.eventTitle) : undefined,
      }))
    : [];

  const eventCollaborators = Array.isArray(row.eventCollaborators)
    ? (row.eventCollaborators as Record<string, unknown>[]).map((ec) => ({
        eventId: String(ec.eventId ?? ''),
        roleId: String(ec.roleId ?? ''),
        status: String(ec.status ?? ''),
        eventTitle: ec.eventTitle != null ? String(ec.eventTitle) : undefined,
        hubModules: Array.isArray(ec.hubModules)
          ? (ec.hubModules as unknown[]).map(String) as HubModuleId[]
          : [],
      }))
    : [];

  return {
    userId: String(row.userId ?? userId),
    primaryRole: readRole(row.primaryRole ?? row.primary_role),
    activeRole: readRole(row.activeRole ?? row.active_role),
    availableRoles: available.length > 0 ? available : [readRole(row.primaryRole)],
    permissions,
    eventRoles,
    eventCollaborators,
  };
}

export async function fetchNavigationForRole(role: AppRole): Promise<NavigationPayload> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_navigation_for_role', { p_role: role });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  const tabs = Array.isArray(row.tabs)
    ? (row.tabs as Record<string, unknown>[])
        .map((t) => ({
          id: String(t.id ?? ''),
          label: String(t.label ?? ''),
          icon: String(t.icon ?? 'home'),
          order: Number(t.order ?? 0),
        }))
        .sort((a, b) => a.order - b.order)
    : [];

  return {
    defaultTab: String(row.defaultTab ?? row.default_tab ?? 'accueil'),
    tabs,
  };
}

export async function switchActiveRole(role: AppRole): Promise<UserPermissionsPayload> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('switch_active_role', { p_role: role });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  const available = Array.isArray(row.availableRoles)
    ? (row.availableRoles as unknown[]).map(readRole)
    : [];

  return {
    userId: String(row.userId ?? ''),
    primaryRole: readRole(row.primaryRole),
    activeRole: readRole(row.activeRole),
    availableRoles: available,
    permissions: Array.isArray(row.permissions) ? (row.permissions as unknown[]).map(String) : [],
    eventRoles: [],
    eventCollaborators: [],
  };
}

export async function logSecurityEvent(action: string, metadata?: Record<string, unknown>): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('log_security_event', { p_action: action, p_metadata: metadata ?? {} });

  if (error) {
    // Best-effort — ne pas exposer l'erreur
  }
}
