import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import {
  ADMINISTRATOR_HUB_MODULES,
  canAdministratorAccessModule,
  canCollaboratorAccessModule,
  type CollaboratorRoleId,
  type HubModuleId,
} from '@/lib/invora-role-taxonomy';
import { isCollaboratorRoleId } from '@/lib/event-management-mode';
import { canAccessHubModule, operationalRoleFromMission } from '@/lib/event-operational-roles';
import { fetchUserPermissions, type EventCollaboratorGrant } from '@/services/permissions.service';
import { listTeamMembers } from '@/services/event-team.service';
import { supabase } from '@/lib/supabase';
import { loadEventOperations } from '@/services/event-collaborators.service';

export type EventHubAccess = {
  loading: boolean;
  isAdministrator: boolean;
  isCollaborator: boolean;
  collaboratorRoleId: CollaboratorRoleId | null;
  allowedModules: HubModuleId[];
  canAccessModule: (module: HubModuleId) => boolean;
  managementMode: 'solo' | 'collaborative' | null;
};

async function resolveIsEventAdministrator(eventId: string, userId: string): Promise<boolean> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('is_event_administrator', { p_event_id: eventId, p_user_id: userId });

  if (!error) return Boolean(data);

  const { data: row } = await supabase
    .from('events')
    .select('organizer_id')
    .eq('id', eventId)
    .maybeSingle();

  return String(row?.organizer_id ?? '') === userId;
}

export function useEventHubAccess(eventId: string): EventHubAccess {
  const { user } = useAuth();

  const adminQuery = useQuery({
    queryKey: ['event-is-admin', user?.id, eventId],
    queryFn: () => resolveIsEventAdministrator(eventId, user!.id),
    enabled: !!user?.id && !!eventId,
    staleTime: 30_000,
  });

  const permsQuery = useQuery({
    queryKey: ['user-permissions', user?.id],
    queryFn: () => fetchUserPermissions(user!.id),
    enabled: !!user?.id,
    staleTime: 60_000,
  });

  const isAcceptedCollaborator = !!permsQuery.data?.eventCollaborators?.some(
    (g) => g.eventId === eventId && g.status === 'accepted',
  );

  const opsQuery = useQuery({
    queryKey: ['event-operations', eventId],
    queryFn: () => loadEventOperations(eventId),
    enabled: !!eventId && (adminQuery.data === true || isAcceptedCollaborator),
    staleTime: 30_000,
  });

  const teamQuery = useQuery({
    queryKey: ['my-team-member', eventId, user?.id],
    queryFn: async () => {
      const members = await listTeamMembers(eventId);
      return members.find((m) => m.userId === user!.id && (m.memberStatus === 'active' || m.memberStatus === 'on_break')) ?? null;
    },
    enabled: !!user?.id && !!eventId && adminQuery.data !== true && !isAcceptedCollaborator,
    staleTime: 30_000,
  });

  return useMemo(() => {
    const loading = adminQuery.isLoading || permsQuery.isLoading || teamQuery.isLoading;
    const grants = permsQuery.data?.eventCollaborators ?? [];
    const grant = grants.find((g) => g.eventId === eventId && g.status === 'accepted');

    const isAdministrator = adminQuery.data === true;
    const isCollaborator = !isAdministrator && !!grant;

    let collaboratorRoleId: CollaboratorRoleId | null = null;
    let allowedModules: HubModuleId[] = [];

    if (isAdministrator) {
      allowedModules = [...ADMINISTRATOR_HUB_MODULES];
    } else if (grant) {
      const roleId = grant.roleId;
      if (isCollaboratorRoleId(roleId)) {
        collaboratorRoleId = roleId;
        allowedModules = [...grant.hubModules];
        if (!allowedModules.includes('activite')) {
          allowedModules = [...allowedModules, 'activite'];
        }
      }
    }

    function canAccessModule(module: HubModuleId): boolean {
      if (loading) return false;
      if (module === 'partenaires') return false;
      if (isAdministrator) return canAdministratorAccessModule(module);
      if (collaboratorRoleId) return canCollaboratorAccessModule(collaboratorRoleId, module);
      if (teamQuery.data) {
        const terrainRole = operationalRoleFromMission(teamQuery.data.mission);
        return canAccessHubModule(terrainRole, module);
      }
      return false;
    }

    return {
      loading,
      isAdministrator,
      isCollaborator,
      collaboratorRoleId,
      allowedModules,
      canAccessModule,
      managementMode: opsQuery.data?.managementMode ?? null,
    };
  }, [
    adminQuery.data,
    adminQuery.isLoading,
    opsQuery.data,
    permsQuery.data,
    permsQuery.isLoading,
    teamQuery.data,
    teamQuery.isLoading,
    eventId,
  ]);
}

export type { EventCollaboratorGrant };
