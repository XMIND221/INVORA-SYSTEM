import { supabase } from '@/lib/supabase';

export type EventSeatClaimRow = {
  seatId: string;
  tableLabel: string | null;
  seatNumber: number | null;
  accessCode: string;
  guestName: string;
  claimedAt: string | null;
};

export async function fetchEventSeatClaims(eventId: string): Promise<EventSeatClaimRow[]> {
  const { data, error } = await supabase
    .from('event_seat_claims')
    .select('seat_id, table_label, seat_number, access_code, guest_name, claimed_at')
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
      claimed_at?: string | null;
    };
    return {
      seatId: String(r.seat_id ?? ''),
      tableLabel: r.table_label ?? null,
      seatNumber: typeof r.seat_number === 'number' ? r.seat_number : null,
      accessCode: String(r.access_code ?? ''),
      guestName: (r.guest_name ?? '').trim() || 'Invité',
      claimedAt: r.claimed_at ?? null,
    };
  });
}
