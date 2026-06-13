import { supabase } from '@/lib/supabase';

export type WalletActivityKind =
  | 'received'
  | 'opened'
  | 'shared'
  | 'downloaded'
  | 'calendar_added'
  | 'used'
  | 'expired';

export type WalletTimelineEntry = {
  id: string;
  accessId: string | null;
  eventId: string | null;
  kind: WalletActivityKind;
  at: string;
  metadata?: Record<string, unknown>;
};

export async function logWalletActivity(input: {
  accessId: string;
  kind: WalletActivityKind;
  eventId?: string;
  metadata?: Record<string, unknown>;
}): Promise<void> {
  try {
    await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('log_wallet_activity', {
      p_access_id: input.accessId,
      p_activity_kind: input.kind,
      p_event_id: input.eventId ?? null,
      p_metadata: input.metadata ?? {},
    });
  } catch {
    /* best-effort audit */
  }
}

export async function logWalletShare(accessId: string, channel = 'app'): Promise<void> {
  try {
    await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('log_wallet_share', {
      p_access_id: accessId,
      p_share_channel: channel,
      p_metadata: {},
    });
  } catch {
    /* best-effort */
  }
}

export async function logWalletDownload(
  accessId: string,
  kind: 'pdf' | 'image' | 'apple_wallet' | 'google_wallet' = 'pdf',
): Promise<void> {
  try {
    await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('log_wallet_download', {
      p_access_id: accessId,
      p_download_kind: kind,
      p_metadata: {},
    });
  } catch {
    /* best-effort */
  }
}

export async function fetchWalletTimeline(limit = 30): Promise<WalletTimelineEntry[]> {
  try {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_wallet_activity_timeline', { p_limit: limit });

    if (error) throw error;
    const rows = Array.isArray(data) ? data : [];
    return rows.map((r) => {
      const row = r as Record<string, unknown>;
      return {
        id: String(row.id ?? ''),
        accessId: row.accessId != null ? String(row.accessId) : null,
        eventId: row.eventId != null ? String(row.eventId) : null,
        kind: String(row.kind ?? 'opened') as WalletActivityKind,
        at: String(row.at ?? ''),
        metadata: row.metadata as Record<string, unknown> | undefined,
      };
    });
  } catch {
    return [];
  }
}
