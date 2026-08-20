import { buildWalletHistory } from '@/lib/wallet-engine';
import { mapWalletRowToAccess, type WalletUnifiedRow } from '@/lib/wallet-mapper';
import { isRpcMissing } from '@/lib/supabase-errors';
import { saveWalletCache, loadWalletCache, getCachedAccess } from '@/services/wallet-cache.service';
import {
  listOfflinePassSnapshots,
  syncOfflinePassSnapshots,
  walletAccessFromSnapshot,
} from '@/lib/visitor/offline-pass-cache';
import { supabase } from '@/lib/supabase';
import type { InvoraAccess, WalletHistoryEntry, WalletReconcileResult } from '@invora-types/access';
import type { WalletAccess } from '@/types/wallet';

async function reconcileWallet(
  userId: string,
  phone?: string | null,
  email?: string | null,
): Promise<WalletReconcileResult | null> {
  try {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('reconcile_user_wallet', {
      p_user_id: userId,
      p_phone: phone ?? null,
      p_email: email ?? null,
    });
    if (error) return null;
    const row = (data ?? {}) as Record<string, unknown>;
    return {
      userId: String(row.userId ?? userId),
      invitationsLinked: Number(row.invitationsLinked ?? 0),
      ticketsLinked: Number(row.ticketsLinked ?? 0),
    };
  } catch {
    return null;
  }
}

async function listViaRpc(userId: string): Promise<InvoraAccess[]> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('list_user_wallet_accesses', { p_user_id: userId });

  if (error) throw error;
  return ((data ?? []) as WalletUnifiedRow[]).map(mapWalletRowToAccess);
}

async function listViaView(userId: string): Promise<InvoraAccess[]> {
  const { data, error } = await supabase
    .from('wallet_access_unified')
    .select('*')
    .or(`user_id.eq.${userId},claimed_by.eq.${userId}`)
    .order('created_at', { ascending: false });

  if (error) throw error;
  return ((data ?? []) as WalletUnifiedRow[]).map(mapWalletRowToAccess);
}

async function enrichAccesses(accesses: InvoraAccess[]): Promise<WalletAccess[]> {
  const eventIds = [...new Set(accesses.map((a) => a.eventId))];
  if (eventIds.length === 0) return accesses;

  const { data: events } = await supabase
    .from('events')
    .select('id, cover_url, organizer_id')
    .in('id', eventIds);

  const organizerIds = [
    ...new Set((events ?? []).map((e) => (e as { organizer_id: string }).organizer_id)),
  ];

  const { data: profiles } = organizerIds.length
    ? await supabase.from('profiles').select('id, full_name').in('id', organizerIds)
    : { data: [] };

  const names = new Map(
    (profiles ?? []).map((p) => [(p as { id: string }).id, (p as { full_name: string | null }).full_name]),
  );

  const meta = new Map<string, { coverUrl?: string; organizerName?: string }>();
  for (const row of events ?? []) {
    const r = row as { id: string; cover_url: string | null; organizer_id: string };
    meta.set(r.id, {
      coverUrl: r.cover_url ?? undefined,
      organizerName: names.get(r.organizer_id) ?? undefined,
    });
  }

  return accesses.map((a) => {
    const m = meta.get(a.eventId);
    return {
      ...a,
      eventCoverUrl: m?.coverUrl,
      organizerName: m?.organizerName,
    };
  });
}

export async function listUserWalletAccesses(
  userId: string,
  options?: { phone?: string; email?: string },
): Promise<WalletAccess[]> {
  await reconcileWallet(userId, options?.phone, options?.email);

  let list: InvoraAccess[];
  try {
    list = await listViaRpc(userId);
  } catch (error) {
    if (!isRpcMissing(error)) throw error;
    list = await listViaView(userId);
  }

  const enriched = await enrichAccesses(list);
  await saveWalletCache(userId, enriched);
  await syncOfflinePassSnapshots(userId, enriched);
  return enriched;
}

export async function getWalletAccess(
  userId: string,
  accessId: string,
): Promise<WalletAccess | undefined> {
  const cached = await getCachedAccess(userId, accessId);
  if (cached) return cached as WalletAccess;

  try {
    const list = await listUserWalletAccesses(userId);
    return list.find((a) => a.accessId === accessId);
  } catch (error) {
    if (isOfflineError(error)) {
      const offline = await loadWalletCache(userId);
      return offline?.accesses.find((a) => a.accessId === accessId) as WalletAccess | undefined;
    }
    throw error;
  }
}

function isOfflineError(error: unknown): boolean {
  const msg = String(error instanceof Error ? error.message : error).toLowerCase();
  return msg.includes('failed to fetch') || msg.includes('network');
}

export async function searchUserWalletAccesses(
  userId: string,
  query: string,
): Promise<WalletAccess[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  try {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('search_user_wallet_accesses', { p_user_id: userId, p_query: q });

    if (error) throw error;
    const rows = ((data ?? []) as WalletUnifiedRow[]).map(mapWalletRowToAccess);
    return enrichAccesses(rows);
  } catch (error) {
    if (!isRpcMissing(error)) throw error;
    const list = await listUserWalletAccesses(userId);
    const lower = q.toLowerCase();
    return list.filter((a) =>
      [a.eventTitle, a.holderName, a.accessCode, a.accessTypeLabel, a.organizerName]
        .filter(Boolean)
        .join(' ')
        .toLowerCase()
        .includes(lower),
    );
  }
}

export type WalletAnalytics = {
  active: number;
  used: number;
  expired: number;
  cancelled: number;
  utilizationRate: number;
};

export async function getWalletAnalytics(userId: string): Promise<WalletAnalytics> {
  try {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_wallet_access_analytics', { p_user_id: userId });

    if (error) throw error;
    const row = (data ?? {}) as Record<string, number>;
    return {
      active: Number(row.active ?? 0),
      used: Number(row.used ?? 0),
      expired: Number(row.expired ?? 0),
      cancelled: Number(row.cancelled ?? 0),
      utilizationRate: Number(row.utilizationRate ?? 0),
    };
  } catch (error) {
    if (!isRpcMissing(error)) throw error;
    const list = await listUserWalletAccesses(userId);
    const active = list.filter((a) =>
      ['distributed', 'opened', 'claimed', 'created'].includes(a.status),
    ).length;
    const used = list.filter((a) => a.status === 'used' || a.status === 'scanned').length;
    const expired = list.filter((a) => a.status === 'expired').length;
    const cancelled = list.filter((a) => a.status === 'cancelled').length;
    const total = list.length;
    return {
      active,
      used,
      expired,
      cancelled,
      utilizationRate: total > 0 ? Math.round((100 * used) / total) : 0,
    };
  }
}

export async function getWalletHistory(userId: string): Promise<WalletHistoryEntry[]> {
  const list = await listUserWalletAccesses(userId);
  return buildWalletHistory(list);
}

export async function claimWalletAccess(publicToken: string, userId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('claim_access', { p_public_token: publicToken, p_user_id: userId });

  if (error) throw error;
}

export async function loadOfflineWallet(userId: string): Promise<WalletAccess[]> {
  const cache = await loadWalletCache(userId);
  const cached = (cache?.accesses ?? []) as WalletAccess[];
  if (cached.length > 0) return cached;
  const snaps = await listOfflinePassSnapshots(userId);
  return snaps.map(walletAccessFromSnapshot);
}
