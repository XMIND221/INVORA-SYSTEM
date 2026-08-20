import { useCalendar } from '@/hooks/useCalendar';
import { useWalletWithOfflineFallback } from '@/hooks/useWalletAccesses';
import { mergeAgendaItems, type AgendaItem } from '@/lib/agenda-merge';
import { resyncAllAgendaReminders } from '@/services/agenda-reminders.service';
import { useEffect, useMemo, useRef } from 'react';

/**
 * Agenda fusionné (Phase 3.5) :
 * - user_calendar_events via useCalendar
 * - accès Wallet réels via useWalletWithOfflineFallback
 * Aucune écriture auto dans user_calendar_events.
 */
export function useAgendaMerged() {
  const calendar = useCalendar();
  const wallet = useWalletWithOfflineFallback();
  const resynced = useRef(false);

  const items: AgendaItem[] = useMemo(
    () => mergeAgendaItems(calendar.events, wallet.data ?? []),
    [calendar.events, wallet.data],
  );

  useEffect(() => {
    if (resynced.current) return;
    if (!calendar.events.length) return;
    resynced.current = true;
    void resyncAllAgendaReminders(calendar.events);
  }, [calendar.events]);

  const loading = calendar.loading && items.length === 0 && !wallet.data?.length;

  return {
    items,
    loading,
    /** Erreur agenda personnel uniquement — Wallet en échec n’bloque pas la vue. */
    error: calendar.error,
    isRefreshing: calendar.isRefreshing || wallet.isFetching,
    walletOffline: wallet.isOffline,
    personalCount: calendar.events.length,
    walletLinkedCount: items.filter((i) => i.origin === 'wallet').length,
    refresh: async () => {
      await Promise.all([calendar.refresh(), wallet.refetch()]);
    },
    creating: calendar.creating,
  };
}
