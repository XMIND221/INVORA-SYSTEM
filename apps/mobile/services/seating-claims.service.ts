import { supabase } from '@/lib/supabase';

export type EventSeatClaimRow = {
  seatId: string;
  tableLabel: string | null;
  seatNumber: number | null;
  accessCode: string;
  guestName: string;
  invitationId: string | null;
  claimedAt: string | null;
};

export async function fetchEventSeatClaims(eventId: string): Promise<EventSeatClaimRow[]> {
  const { data, error } = await supabase
    .from('event_seat_claims')
    .select('seat_id, table_label, seat_number, access_code, guest_name, invitation_id, claimed_at')
    .eq('event_id', eventId)
    .order('claimed_at', { ascending: false });

  if (error || !Array.isArray(data)) return [];

  return data.map((row) => {
    const r = row as {
      seat_id?: string;
      table_label?: string | null;
      seat_number?: number | null;
      access_code?: string;
      guest_name?: string | null;
      invitation_id?: string | null;
      claimed_at?: string | null;
    };
    return {
      seatId: String(r.seat_id ?? ''),
      tableLabel: r.table_label ?? null,
      seatNumber: typeof r.seat_number === 'number' ? r.seat_number : null,
      accessCode: String(r.access_code ?? ''),
      guestName: (r.guest_name ?? '').trim() || 'Invité',
      invitationId: r.invitation_id ?? null,
      claimedAt: r.claimed_at ?? null,
    };
  });
}

export async function assignEventSeat(eventId: string, invitationId: string, seatId: string): Promise<void> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('assign_event_seat', {
    p_event_id: eventId,
    p_invitation_id: invitationId,
    p_seat_id: seatId,
  });
  if (error) throw error;
  const row = (data ?? {}) as { ok?: boolean; reason?: string };
  if (row.ok !== true) {
    throw new Error(String(row.reason || 'seat_taken'));
  }
}
