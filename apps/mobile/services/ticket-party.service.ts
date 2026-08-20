import { supabase } from '@/lib/supabase';
import { buildShareableClaimUrl } from '@/lib/public-claim-url';
import { buildPackClaimRef } from '@/lib/visitor-party';

export type TicketPartyArm = {
  qrPayload: string;
  partySize: number;
  remaining: number;
  expiresAt: string;
  shareToken: string;
};

function readJson(data: unknown): Record<string, unknown> {
  if (!data || typeof data !== 'object') return {};
  return data as Record<string, unknown>;
}

export async function armTicketPartyEntry(
  eventId: string,
  partySize: number,
): Promise<TicketPartyArm> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('arm_ticket_party_entry', {
    p_event_id: eventId,
    p_party_size: partySize,
  });
  if (error) throw error;
  const row = readJson(data);
  const qr = String(row.qrPayload ?? '');
  if (!qr) throw new Error('arm_failed');
  return {
    qrPayload: qr,
    partySize: Number(row.partySize ?? partySize),
    remaining: Number(row.remaining ?? 0),
    expiresAt: String(row.expiresAt ?? ''),
    shareToken: String(row.shareToken ?? ''),
  };
}

export async function fetchTicketPartyPack(eventId: string): Promise<{
  shareToken: string;
  remaining: number;
} | null> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_ticket_party_pack', { p_event_id: eventId });
  if (error) throw error;
  const row = readJson(data);
  const shareToken = String(row.shareToken ?? '').trim();
  if (!shareToken) return null;
  return { shareToken, remaining: Number(row.remaining ?? 0) };
}

export async function claimTicketPartySeat(shareToken: string): Promise<{ eventId: string }> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('claim_ticket_party_seat', { p_share_token: shareToken.trim() });
  if (error) throw error;
  const row = readJson(data);
  return { eventId: String(row.eventId ?? '') };
}

export function buildPackSeatShareUrl(shareToken: string): string {
  return buildShareableClaimUrl(buildPackClaimRef(shareToken));
}
