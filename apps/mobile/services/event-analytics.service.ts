import { mapEventAnalytics, type AnalyticsPeriod, type EventAnalytics } from '@/lib/event-analytics';
import { supabase } from '@/lib/supabase';

/** Un appel serveur — agrégats déjà calculés. Jamais d’organizerId client. */
export async function getEventAnalytics(
  eventId: string,
  period: AnalyticsPeriod,
): Promise<EventAnalytics | null> {
  const id = eventId.trim();
  if (!id) return null;

  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_event_analytics', { p_event_id: id, p_period: period });

  if (error) throw error;
  if (data == null) return null;
  const row = (typeof data === 'object' ? data : {}) as Record<string, unknown>;
  return mapEventAnalytics(row, period);
}
