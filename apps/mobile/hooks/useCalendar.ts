import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useCallback } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import { feedback } from '@/lib/feedback';
import type {
  CreateCalendarEventInput,
  ListCalendarEventsOptions,
  UpdateCalendarEventInput,
} from '@/lib/calendar-types';
import {
  createCalendarEvent,
  deleteCalendarEvent,
  findCalendarEventBySource,
  getCalendarEvent,
  listCalendarEvents,
  updateCalendarEvent,
} from '@/services/calendar.service';
import {
  cancelAgendaReminder,
  syncAgendaReminder,
} from '@/services/agenda-reminders.service';

const LIST_KEY = ['calendar', 'list'] as const;

/**
 * Agenda personnel — data + sync rappels locaux (finalisation Phase 3).
 * AuthGate : sans user → liste vide / mutations refusées.
 */
export function useCalendar(options?: ListCalendarEventsOptions) {
  const { user } = useAuth();
  const userId = user?.id;
  const queryClient = useQueryClient();

  const listQuery = useQuery({
    queryKey: [...LIST_KEY, userId, options?.from ?? null, options?.to ?? null, options?.fromDate ?? null, options?.toDate ?? null],
    queryFn: () => listCalendarEvents(options),
    enabled: !!userId,
    staleTime: 30_000,
  });

  const invalidate = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: [...LIST_KEY, userId] });
  }, [queryClient, userId]);

  const createMutation = useMutation({
    mutationFn: async (input: CreateCalendarEventInput) => {
      if (!userId) throw new Error('Connectez-vous pour gérer votre agenda.');
      return createCalendarEvent(input);
    },
    onError: (err) => {
      feedback.error(err instanceof Error ? err.message : 'Création impossible');
    },
    onSuccess: (event) => {
      feedback.success('Ajouté à l’agenda');
      void syncAgendaReminder(event).then((r) => {
        if (r.permission === 'denied' && inputHadReminder(event.reminderMinutes)) {
          feedback.info('Événement enregistré. Activez les notifications pour les rappels.');
        }
      });
      void invalidate();
    },
  });

  const updateMutation = useMutation({
    mutationFn: async ({ id, input }: { id: string; input: UpdateCalendarEventInput }) => {
      if (!userId) throw new Error('Connectez-vous pour gérer votre agenda.');
      return updateCalendarEvent(id, input);
    },
    onError: (err) => {
      feedback.error(err instanceof Error ? err.message : 'Modification impossible');
    },
    onSuccess: (event) => {
      feedback.success('Agenda mis à jour');
      void syncAgendaReminder(event);
      void invalidate();
    },
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      if (!userId) throw new Error('Connectez-vous pour gérer votre agenda.');
      await cancelAgendaReminder(id);
      return deleteCalendarEvent(id);
    },
    onError: (err) => {
      feedback.error(err instanceof Error ? err.message : 'Suppression impossible');
    },
    onSuccess: () => {
      feedback.success('Événement retiré');
      void invalidate();
    },
  });

  return {
    userId,
    events: listQuery.data ?? [],
    loading: listQuery.isLoading,
    isLoading: listQuery.isLoading,
    isRefreshing: listQuery.isRefetching,
    error: listQuery.error,
    refresh: async () => {
      await listQuery.refetch();
    },
    createEvent: (input: CreateCalendarEventInput) => createMutation.mutateAsync(input),
    updateEvent: (id: string, input: UpdateCalendarEventInput) =>
      updateMutation.mutateAsync({ id, input }),
    deleteEvent: (id: string) => deleteMutation.mutateAsync(id),
    getEvent: getCalendarEvent,
    findBySource: findCalendarEventBySource,
    creating: createMutation.isPending,
    updating: updateMutation.isPending,
    deleting: deleteMutation.isPending,
  };
}

function inputHadReminder(minutes: number | null | undefined): boolean {
  return minutes != null && minutes >= 0;
}
