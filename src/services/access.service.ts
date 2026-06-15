import { supabase } from '@/supabase/client';
import { buildWalletHistory } from '@/features/engines/access.engine';
import type {
  InvoraAccess,
  WalletAnalyticsSnapshot,
  WalletHistoryEntry,
  WalletReconcileResult,
} from '@/types/access';
import {
  getWalletAnalytics,
  listUserWalletAccesses,
  searchUserWalletAccesses,
} from '@/services/wallet.service';

export async function reconcileUserWallet(input: {
  userId: string;
  phone?: string;
  email?: string;
}): Promise<WalletReconcileResult> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('reconcile_user_wallet', {
    p_user_id: input.userId,
    p_phone: input.phone ?? null,
    p_email: input.email ?? null,
  });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  return {
    userId: String(row.userId ?? input.userId),
    invitationsLinked: Number(row.invitationsLinked ?? 0),
    ticketsLinked: Number(row.ticketsLinked ?? 0),
  };
}

export async function claimAccess(publicToken: string, userId: string): Promise<void> {
  const { error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('claim_access', { p_public_token: publicToken, p_user_id: userId });

  if (error) throw error;
}

export const accessService = {
  async listAccesses(userId: string): Promise<InvoraAccess[]> {
    return listUserWalletAccesses(userId);
  },

  async getAccess(accessId: string, userId: string): Promise<InvoraAccess | undefined> {
    const list = await accessService.listAccesses(userId);
    return list.find((a) => a.accessId === accessId);
  },

  async search(query: string, userId: string): Promise<InvoraAccess[]> {
    return searchUserWalletAccesses(userId, query);
  },

  async history(userId: string): Promise<WalletHistoryEntry[]> {
    return buildWalletHistory(await accessService.listAccesses(userId));
  },

  async analytics(userId: string): Promise<WalletAnalyticsSnapshot> {
    return getWalletAnalytics(userId);
  },

  reconcile: reconcileUserWallet,
  claim: claimAccess,
};
