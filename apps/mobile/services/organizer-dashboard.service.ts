import { supabase } from '@/lib/supabase';
import {
  mapOrganizerDashboardSnapshot,
  type OrganizerDashboardSnapshot,
} from '@/lib/organizer-dashboard';

/** Agrégats dashboard — auth.uid() côté serveur. Jamais d’organizerId client. */
export async function getOrganizerDashboardSnapshot(): Promise<OrganizerDashboardSnapshot> {
  const { data, error } = await supabase.rpc('get_organizer_dashboard_snapshot');
  if (error) throw error;
  const rows = (data ?? []) as Record<string, unknown>[];
  return mapOrganizerDashboardSnapshot(rows[0] ?? null);
}
