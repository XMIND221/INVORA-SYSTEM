import { supabase } from '@/supabase/client';
import type { EventRoleType } from '@/types/roles';

export interface UserEventRoleRow {
  eventId: string;
  role: EventRoleType;
}

/** Lecture directe table existante — pas de nouveau RPC. */
export async function fetchUserEventRoles(userId: string): Promise<UserEventRoleRow[]> {
  const { data, error } = await supabase
    .from('event_roles')
    .select('event_id, role')
    .eq('user_id', userId);

  if (error) throw error;

  return (data ?? []).map((row) => ({
    eventId: String(row.event_id),
    role: row.role as EventRoleType,
  }));
}
