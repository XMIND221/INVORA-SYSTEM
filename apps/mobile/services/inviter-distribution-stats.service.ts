import { supabase } from '@/lib/supabase';
import { isRpcMissing, getSupabaseMessage } from '@/lib/supabase-errors';

export type InviterDistributionStats = {
  invitationsSent: number;
  cardsRecovered: number;
  cardsDownloaded: number;
  presentEventDay: number;
  creditsConsumed: number;
  creditsRemaining: number;
  creditsPurchased: number;
  creditsReserved: number;
  creditsHeld: number;
  creditsConsumedOnEvent: number;
};

export type InviterCardRecoveryRow = {
  id: string;
  guestName: string;
  claimedAt: string | null;
  claimedDate: string;
  claimedTime: string;
  statusLabel: string;
  canReset: boolean;
};

function mapStats(data: unknown): InviterDistributionStats | null {
  if (!data || typeof data !== 'object') return null;
  const row = data as Record<string, unknown>;
  return {
    invitationsSent: Number(row.invitationsSent ?? 0),
    cardsRecovered: Number(row.cardsRecovered ?? 0),
    cardsDownloaded: Number(row.cardsDownloaded ?? 0),
    presentEventDay: Number(row.presentEventDay ?? 0),
    creditsConsumed: Number(row.creditsConsumed ?? 0),
    creditsRemaining: Number(row.creditsRemaining ?? 0),
    creditsPurchased: Number(row.creditsPurchased ?? 0),
    creditsReserved: Number(row.creditsReserved ?? 0),
    creditsHeld: Number(row.creditsHeld ?? 0),
    creditsConsumedOnEvent: Number(row.creditsConsumedOnEvent ?? 0),
  };
}

function mapRecoveryRow(row: Record<string, unknown>): InviterCardRecoveryRow {
  return {
    id: String(row.id ?? ''),
    guestName: String(row.guestName ?? 'Invité'),
    claimedAt: row.claimedAt != null ? String(row.claimedAt) : null,
    claimedDate: String(row.claimedDate ?? '—'),
    claimedTime: String(row.claimedTime ?? '—'),
    statusLabel: String(row.statusLabel ?? 'Carte récupérée'),
    canReset: row.canReset === true,
  };
}

export async function fetchInviterDistributionStats(
  eventId: string,
): Promise<InviterDistributionStats | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_inviter_event_distribution_stats', { p_event_id: eventId });

  if (error) {
    if (isRpcMissing(error)) return null;
    console.warn('[distribution-stats]', getSupabaseMessage(error));
    return null;
  }

  return mapStats(data);
}

export async function fetchInviterCardRecoveries(
  eventId: string,
  limit = 30,
): Promise<InviterCardRecoveryRow[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_inviter_card_recoveries', { p_event_id: eventId, p_limit: limit });

  if (error) {
    if (isRpcMissing(error)) return [];
    console.warn('[card-recoveries]', getSupabaseMessage(error));
    return [];
  }

  if (!Array.isArray(data)) return [];
  return data.map((row) => mapRecoveryRow(row as Record<string, unknown>));
}

export async function resetInviterGuestClaim(invitationId: string): Promise<{ ok: boolean; reason?: string }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reset_inviter_guest_claim', { p_invitation_id: invitationId });

  if (error) {
    if (isRpcMissing(error)) return { ok: false, reason: 'service_unavailable' };
    console.warn('[reset-claim]', getSupabaseMessage(error));
    return { ok: false, reason: 'service_unavailable' };
  }

  if (!data || typeof data !== 'object') return { ok: false, reason: 'unknown' };
  const row = data as Record<string, unknown>;
  if (row.ok !== true) return { ok: false, reason: String(row.reason ?? 'unknown') };
  return { ok: true };
}
