import { useMutation, useQueryClient } from '@tanstack/react-query';
import { inviterService } from '@/services/inviter.service';
import { isQueryBlocking, useTimedQuery } from '@/hooks/useTimedQuery';
import type { DistributionChannel, InviterGuestInput } from '@/types/inviter';

export const inviterQueryKeys = {
  guests: (eventId: string) => ['inviter-guests', eventId] as const,
  accessTypes: (eventId: string) => ['inviter-access-types', eventId] as const,
  publicInvitation: (token: string) => ['public-invitation', token] as const,
};

export function useInviterGuests(eventId: string | undefined) {
  const enabled = !!eventId;
  const query = useTimedQuery({
    queryKey: inviterQueryKeys.guests(eventId ?? ''),
    queryFn: async () => {
      await inviterService.initEvent(eventId!);
      return inviterService.listGuests(eventId!);
    },
    enabled,
  });

  return {
    ...query,
    data: query.data ?? [],
    isBlocking: isQueryBlocking(query, enabled),
  };
}

export function useInviterAccessTypes(eventId: string | undefined) {
  const enabled = !!eventId;
  const query = useTimedQuery({
    queryKey: inviterQueryKeys.accessTypes(eventId ?? ''),
    queryFn: async () => {
      await inviterService.initEvent(eventId!);
      return inviterService.listAccessTypes(eventId!);
    },
    enabled,
  });

  return {
    ...query,
    data: query.data ?? [],
    isBlocking: isQueryBlocking(query, enabled),
  };
}

export function useInviterAnalytics(eventId: string | undefined) {
  const guestsQuery = useInviterGuests(eventId);
  return {
    ...guestsQuery,
    data: guestsQuery.data
      ? inviterService.computeAnalyticsFromGuests(guestsQuery.data)
      : undefined,
    isBlocking: guestsQuery.isBlocking,
  };
}

export function usePublicInvitation(token: string | undefined) {
  const enabled = !!token;
  const query = useTimedQuery({
    queryKey: inviterQueryKeys.publicInvitation(token ?? ''),
    queryFn: () => inviterService.getPublicInvitation(token!),
    enabled,
  });

  return {
    ...query,
    isBlocking: isQueryBlocking(query, enabled),
  };
}

export function useInvalidateInviter() {
  const qc = useQueryClient();
  return (eventId?: string) => {
    if (eventId) {
      void qc.invalidateQueries({ queryKey: inviterQueryKeys.guests(eventId) });
      void qc.invalidateQueries({ queryKey: inviterQueryKeys.accessTypes(eventId) });
    } else {
      void qc.invalidateQueries({ queryKey: ['inviter-guests'] });
      void qc.invalidateQueries({ queryKey: ['inviter-access-types'] });
    }
    void qc.invalidateQueries({ queryKey: ['public-invitation'] });
  };
}

export function useAddInviterGuest(eventId: string) {
  const invalidate = useInvalidateInviter();
  const qc = useQueryClient();

  return useMutation({
    mutationFn: (input: InviterGuestInput) => inviterService.addGuest(eventId, input),
    onSuccess: (result) => {
      if (result.guest) {
        invalidate(eventId);
        void qc.invalidateQueries({ queryKey: inviterQueryKeys.guests(eventId) });
      }
    },
  });
}

export function useDistributeInvitations(eventId: string) {
  const invalidate = useInvalidateInviter();

  return useMutation({
    mutationFn: (input: { guestIds: string[]; channels: DistributionChannel[] }) =>
      inviterService.distribute(eventId, input.guestIds, input.channels),
    onSuccess: () => invalidate(eventId),
  });
}
