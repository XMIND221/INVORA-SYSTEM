import { getDeviceId } from '@/lib/device-id';
import { supabase } from '@/lib/supabase';

export type PublicSeat = {
  id: string;
  tableLabel: string;
  number: number;
  accessCode: string;
  accessLabel?: string;
};

export type OccupiedSeat = {
  seatId: string;
  tableLabel: string | null;
  seatNumber: number | null;
  accessCode: string;
  guestName: string;
  mine?: boolean;
};

export type PublicSeating = {
  active: boolean;
  seats: PublicSeat[];
  occupied: OccupiedSeat[];
  mine: OccupiedSeat | null;
};

function rpc(name: string, args: Record<string, unknown>) {
  return (
    supabase.rpc as (fn: string, body: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )(name, args);
}

export function seatPlaceLabel(seat: { tableLabel?: string | null; seatNumber?: number | null } | null): string | null {
  if (!seat) return null;
  const table = seat.tableLabel?.trim() || 'Table';
  const number = seat.seatNumber ?? '—';
  return `${table} · n° ${number}`;
}

export async function fetchPublicSeating(
  eventKey: string,
  accessCode?: string | null,
  whatsapp?: string | null,
): Promise<PublicSeating> {
  const deviceId = await getDeviceId();
  const { data, error } = await rpc('get_public_event_seating', {
    p_event_key: eventKey,
    p_access_code: accessCode ?? null,
    p_device_id: deviceId,
    p_whatsapp: whatsapp ?? null,
  });
  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  if (row.ok === false || row.active !== true) {
    return { active: false, seats: [], occupied: [], mine: null };
  }
  return {
    active: true,
    seats: Array.isArray(row.seats) ? (row.seats as PublicSeat[]) : [],
    occupied: Array.isArray(row.occupied) ? (row.occupied as OccupiedSeat[]) : [],
    mine: row.mine && typeof row.mine === 'object' ? (row.mine as OccupiedSeat) : null,
  };
}

export async function claimPublicSeat(eventKey: string, seatId: string, whatsapp?: string | null): Promise<void> {
  const deviceId = await getDeviceId();
  const { data, error } = await rpc('claim_event_seat', {
    p_event_key: eventKey,
    p_secret_code: '',
    p_device_id: deviceId,
    p_seat_id: seatId,
    p_whatsapp: whatsapp ?? null,
  });
  if (error) throw error;
  const row = (data ?? {}) as { ok?: boolean; reason?: string };
  if (row.ok !== true) throw new Error(String(row.reason || 'seat_taken'));
}
