import { useMemo } from 'react';
import { useRole } from '@/contexts/RoleContext';
import { useOrganizerEvents } from '@/hooks/useOrganizerEvents';
import {
  CANONICAL_TABS,
  mergeNavigationForRoles,
  type ResolvedNavigationPayload,
} from '@/lib/navigation-engine';

/** Navigation visible — injecte Mother Cards si l'utilisateur gère des événements */
export function useResolvedNavigation(): ResolvedNavigationPayload {
  const { availableRoles, can, permissionsPayload } = useRole();
  const eventsQuery = useOrganizerEvents();

  return useMemo(() => {
    const backendPerms = permissionsPayload?.permissions ?? [];
    const base = mergeNavigationForRoles(availableRoles, backendPerms);
    const hasMcTab = base.tabs.some((t) => t.id === 'evenements');
    if (hasMcTab) return base;

    const hasOrganizerEvents = (eventsQuery.data?.length ?? 0) > 0;
    const canEvents =
      can('events.view') || can('events.create') || can('events.manage') || hasOrganizerEvents;

    if (!canEvents) return base;

    const walletIdx = base.tabs.findIndex((t) => t.id === 'wallet');
    const insertAt = walletIdx >= 0 ? walletIdx : base.tabs.length;
    const mcTab = CANONICAL_TABS.find((t) => t.id === 'evenements')!;
    const tabs = [...base.tabs];
    tabs.splice(insertAt, 0, mcTab);

    return {
      defaultTab: base.defaultTab,
      tabs: tabs.map((t, i) => ({ ...t, order: i + 1 })),
    };
  }, [availableRoles, can, eventsQuery.data, permissionsPayload?.permissions]);
}
