import { useQuery } from '@tanstack/react-query';
import { useMemo } from 'react';
import { useExperienceHub } from '@/hooks/useExperienceHub';
import { organizerEventToMockEvent } from '@/lib/invora-event-adapter';
import type { MockEvent } from '@/lib/invora-mock';
import { fetchEventClaimSecret } from '@/services/event-claim-secret.service';

/**
 * Live hub → MockEvent shape for legacy chrome.
 * Never invents an event: null when hub has no real row.
 */
export function useInvoraEventView(eventId: string | undefined) {
  const hub = useExperienceHub(eventId);

  const secretQuery = useQuery({
    queryKey: ['event-claim-secret', eventId, hub.event?.slug],
    queryFn: () => fetchEventClaimSecret(String(eventId), hub.event?.slug),
    enabled: !!eventId && !!hub.event,
    staleTime: 60_000,
  });

  const mockEvent: MockEvent | null = useMemo(() => {
    if (!hub.event) return null;
    return organizerEventToMockEvent(hub.event, {
      inviter: hub.inviter,
      vendre: hub.vendre,
      scanner: hub.scanner,
      secretCode: secretQuery.data,
      ticketTypes: hub.vendre?.ticketTypesCount,
    });
  }, [hub.event, hub.inviter, hub.vendre, hub.scanner, secretQuery.data]);

  return {
    event: mockEvent,
    hub,
    secretCode: secretQuery.data ?? '',
    isLoading: hub.isLoading,
    isError: hub.isError,
    refetch: hub.refetch,
  };
}
