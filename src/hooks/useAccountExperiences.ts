import { useMemo } from 'react';
import { useAuthReady } from '@/hooks/useAuthReady';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import { usePartnerDashboard } from '@/hooks/usePartnerDashboard';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';
import { fetchUserEventRoles } from '@/services/event-roles.service';
import { canAccessOperationalSpace } from '@/lib/experience-universe';
import type { EventUniverse } from '@/types/event';
import type { EventRoleType } from '@/types/roles';

const ORGANIZER_ROLES: EventRoleType[] = ['owner', 'organizer', 'staff'];
const SCANNER_ROLE_KEYS = new Set(['scanner', 'chef_scanner', 'scanner_agent', 'supervisor']);

export type ExperienceSpace = 'inviter' | 'vendre' | 'diffusion' | 'scanner';

export function useAccountExperiences() {
  const { userId, isAuthenticated, canFetch } = useAuthReady();
  const { events: organizerEvents, isLoading: orgLoading } = useOrganizerEvents();
  const partnerQuery = usePartnerDashboard();
  const partnerData = partnerQuery.data;

  const rolesQuery = useTimedQuery({
    queryKey: ['user-event-roles', userId],
    queryFn: () => fetchUserEventRoles(userId!),
    enabled: canFetch,
  });

  const organizerIds = useMemo(
    () => new Set(organizerEvents.map((e) => e.id)),
    [organizerEvents],
  );

  const rolesByEvent = useMemo(() => {
    const map = new Map<string, Set<EventRoleType>>();
    for (const row of rolesQuery.data ?? []) {
      const set = map.get(row.eventId) ?? new Set<EventRoleType>();
      set.add(row.role);
      map.set(row.eventId, set);
    }
    for (const id of organizerIds) {
      const set = map.get(id) ?? new Set<EventRoleType>();
      set.add('owner');
      map.set(id, set);
    }
    return map;
  }, [rolesQuery.data, organizerIds]);

  const partnerEventIds = useMemo(
    () => new Set((partnerData?.campaigns ?? []).map((c) => c.eventId)),
    [partnerData?.campaigns],
  );

  const canAccessEvent = (eventId: string): boolean => {
    if (organizerIds.has(eventId)) return true;
    if (rolesByEvent.has(eventId)) return true;
    if (partnerEventIds.has(eventId)) return true;
    return false;
  };

  const hasEventRole = (eventId: string, roles: EventRoleType[]): boolean => {
    const set = rolesByEvent.get(eventId);
    if (!set) return false;
    return roles.some((r) => set.has(r));
  };

  const canManageExperience = (eventId: string): boolean =>
    organizerIds.has(eventId) || hasEventRole(eventId, ORGANIZER_ROLES);

  const canUseScannerSpace = (eventId: string): boolean => {
    if (canManageExperience(eventId)) return true;
    const set = rolesByEvent.get(eventId);
    if (!set) return false;
    return [...set].some((r) => SCANNER_ROLE_KEYS.has(r));
  };

  const canUseDiffusionAsPartner = (eventId: string): boolean =>
    partnerEventIds.has(eventId) || canManageExperience(eventId);

  const eventUniverse = (eventId: string): EventUniverse | undefined =>
    organizerEvents.find((e) => e.id === eventId)?.universe;

  const canAccessSpace = (eventId: string, space: ExperienceSpace): boolean => {
    if (!canAccessEvent(eventId)) return false;
    const universe = eventUniverse(eventId);
    if (!universe) return false;

    switch (space) {
      case 'inviter':
      case 'vendre':
        return canManageExperience(eventId) && canAccessOperationalSpace(universe, space);
      case 'diffusion':
        return canUseDiffusionAsPartner(eventId);
      case 'scanner':
        return canUseScannerSpace(eventId);
      default:
        return false;
    }
  };

  const scannerResumeEventId = useMemo(() => {
    for (const [eventId, roles] of rolesByEvent) {
      if ([...roles].some((r) => SCANNER_ROLE_KEYS.has(r))) return eventId;
    }
    return organizerEvents[0]?.id;
  }, [rolesByEvent, organizerEvents]);

  return {
    organizerEvents,
    partnerCampaigns: partnerData?.campaigns ?? [],
    isLoading:
      canFetch &&
      (orgLoading || partnerQuery.isBlocking || isQueryBlocking(rolesQuery, canFetch)),
    canAccessEvent,
    canManageExperience,
    canUseScannerSpace,
    canAccessSpace,
    scannerResumeEventId,
    rolesByEvent,
  };
}
