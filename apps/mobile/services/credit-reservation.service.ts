import { supabase } from '@/lib/supabase';
import { getSupabaseMessage, isRpcMissing } from '@/lib/supabase-errors';

export type ReserveEventCreditsResult = {
  ok: boolean;
  skipped?: boolean;
  unchanged?: boolean;
  reason?: string;
  reserved?: number;
  held?: number;
  consumed?: number;
  delta?: number;
  released?: number;
  available?: number;
  needed?: number;
};

export type ReleaseEventCreditsResult = {
  ok: boolean;
  skipped?: boolean;
  released: number;
  reserved?: number;
  consumed?: number;
  available?: number;
};

/**
 * Réserve des crédits pour un événement INVITER (hold jusqu’aux claims).
 */
export async function reserveEventCredits(
  eventId: string,
  amount: number,
): Promise<ReserveEventCreditsResult> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reserve_event_credits', {
    p_event_id: eventId,
    p_amount: Math.max(0, Math.floor(amount)),
  });

  if (error) {
    if (isRpcMissing(error)) {
      return { ok: false, skipped: true, reason: 'rpc_missing' };
    }
    throw new Error(getSupabaseMessage(error));
  }

  if (!data || typeof data !== 'object') {
    return { ok: false, reason: 'unknown' };
  }

  const row = data as Record<string, unknown>;
  return {
    ok: row.ok === true,
    skipped: row.skipped === true,
    unchanged: row.unchanged === true,
    reason: row.reason != null ? String(row.reason) : undefined,
    reserved: row.reserved != null ? Number(row.reserved) : undefined,
    held: row.held != null ? Number(row.held) : undefined,
    consumed: row.consumed != null ? Number(row.consumed) : undefined,
    delta: row.delta != null ? Number(row.delta) : undefined,
    released: row.released != null ? Number(row.released) : undefined,
    available: row.available != null ? Number(row.available) : undefined,
    needed: row.needed != null ? Number(row.needed) : undefined,
  };
}

/**
 * Libère le hold non consommé d’un événement (crédits redeviennent disponibles).
 */
export async function releaseEventCreditReservation(
  eventId: string,
): Promise<ReleaseEventCreditsResult> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('release_event_credit_reservation', { p_event_id: eventId });

  if (error) {
    if (isRpcMissing(error)) {
      return { ok: false, skipped: true, released: 0 };
    }
    throw new Error(getSupabaseMessage(error));
  }

  if (!data || typeof data !== 'object') {
    return { ok: false, released: 0 };
  }

  const row = data as Record<string, unknown>;
  return {
    ok: row.ok === true,
    skipped: row.skipped === true,
    released: Number(row.released ?? 0),
    reserved: row.reserved != null ? Number(row.reserved) : undefined,
    consumed: row.consumed != null ? Number(row.consumed) : undefined,
    available: row.available != null ? Number(row.available) : undefined,
  };
}

/** Hold réellement posé — jamais un skip RPC silencieux. */
export function creditHoldSucceeded(result: ReserveEventCreditsResult): boolean {
  return result.ok === true && result.skipped !== true;
}

export function creditHoldUserMessage(
  result: ReserveEventCreditsResult,
  places: number,
): string | null {
  if (creditHoldSucceeded(result)) return null;
  if (result.reason === 'insufficient_credits') {
    return `Crédits insuffisants pour réserver ${places} place${places > 1 ? 's' : ''}. Rechargez dans Compte → Crédits.`;
  }
  if (result.skipped || result.reason === 'rpc_missing') {
    return 'Impossible de bloquer les crédits. Sans ce blocage, les invités ne pourront pas ouvrir leur carte. Réessayez.';
  }
  return 'Le blocage des crédits a échoué. Réessayez avant de distribuer.';
}
