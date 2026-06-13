import { getDeviceId } from '@/lib/device-id';
import { supabase } from '@/lib/supabase';

export type GuestAccessKind = 'invitation' | 'ticket';

export type GuestAccessSummary = {
  invitationCount: number;
  ticketCount: number;
  totalCount: number;
  shouldPromptAccount: boolean;
};

function mapSummary(row: Record<string, unknown> | null): GuestAccessSummary {
  return {
    invitationCount: Number(row?.invitationCount ?? 0),
    ticketCount: Number(row?.ticketCount ?? 0),
    totalCount: Number(row?.totalCount ?? 0),
    shouldPromptAccount: Boolean(row?.shouldPromptAccount ?? false),
  };
}

export async function recordGuestAccess(input: {
  kind: GuestAccessKind;
  publicToken: string;
  eventId?: string | null;
}): Promise<GuestAccessSummary> {
  const deviceId = await getDeviceId();
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('record_guest_access', {
    p_device_id: deviceId,
    p_access_kind: input.kind,
    p_public_token: input.publicToken,
    p_event_id: input.eventId ?? null,
  });

  if (error) throw error;
  return mapSummary((data ?? {}) as Record<string, unknown>);
}

export async function getGuestAccessSummary(): Promise<GuestAccessSummary> {
  const deviceId = await getDeviceId();
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_guest_access_summary', { p_device_id: deviceId });

  if (error) throw error;
  return mapSummary((data ?? {}) as Record<string, unknown>);
}

export async function linkGuestAccessesToUser(): Promise<{ linked: number; errors: number }> {
  const deviceId = await getDeviceId();
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('link_guest_accesses_to_user', { p_device_id: deviceId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    linked: Number(row.linked ?? 0),
    errors: Number(row.errors ?? 0),
  };
}
