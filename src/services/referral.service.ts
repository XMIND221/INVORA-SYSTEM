import { supabase } from '@/supabase/client';

export type ReferralApplicationStatus = 'pending' | 'approved' | 'rejected' | 'suspended';
export type ReferralWithdrawalStatus = 'requested' | 'reviewing' | 'paid' | 'rejected';

export type ReferralApplication = {
  id: string;
  user_id: string;
  category: string;
  activity_name: string;
  activity_city: string;
  activity_phone: string;
  activity_email: string;
  first_name: string;
  last_name: string;
  phone: string;
  email: string;
  proof_note: string | null;
  payout_method: string | null;
  payout_contact: string | null;
  status: ReferralApplicationStatus;
  rejection_reason: string | null;
  reviewed_by: string | null;
  reviewed_at: string | null;
  created_at: string;
  updated_at?: string;
  partner_id?: string | null;
  partner_code?: string | null;
  partner_tier?: string | null;
  partner_active?: boolean | null;
};

export type ReferralWallet = {
  availableFcfa: number;
  pendingFcfa: number;
  earnedFcfa: number;
  withdrawnFcfa: number;
  heldFcfa?: number;
};

export type ReferralAdminOverview = {
  pendingApplications: number;
  approvedApplications: number;
  partners: number;
  activePartners: number;
  withdrawalsOpen: number;
  commissionsPendingFcfa: number;
  commissionsAvailableFcfa: number;
  withdrawalsPaidFcfa: number;
};

export type ReferralPartnerRow = {
  id: string;
  user_id: string;
  application_id: string | null;
  code: string;
  category: string;
  activity_name: string;
  status_tier: string;
  is_active: boolean;
  payout_method: string | null;
  payout_contact: string | null;
  payout_verified: boolean;
  created_at: string;
  first_name?: string | null;
  last_name?: string | null;
  email?: string | null;
  phone?: string | null;
  activity_city?: string | null;
  wallet?: ReferralWallet | null;
  clients?: number;
};

export type ReferralWithdrawalRow = {
  id: string;
  partner_id: string;
  amount_fcfa: number;
  status: ReferralWithdrawalStatus;
  requested_at: string;
  processed_at: string | null;
  note: string | null;
  partner_code?: string;
  activity_name?: string;
  payout_method?: string | null;
  payout_contact?: string | null;
  payout_verified?: boolean;
};

export type ReferralCommissionRow = {
  id: string;
  partner_id?: string;
  partner_code?: string;
  activity_name?: string;
  client_user_id: string;
  client_email?: string | null;
  client_name?: string | null;
  credits: number;
  catalog_fcfa: number;
  discount_fcfa: number;
  paid_fcfa: number;
  commission_fcfa: number;
  status: string;
  created_at: string;
};

export type ReferralAttributionRow = {
  id: string;
  client_user_id: string;
  client_email?: string | null;
  client_name?: string | null;
  status: string;
  starts_at: string;
  ends_at: string;
};

export type ReferralAdminDossier = {
  application: ReferralApplication | null;
  partner: Record<string, unknown> | null;
  wallet: ReferralWallet | null;
  stats: { clients: number; clicks: number; purchases: number };
  commissions: ReferralCommissionRow[];
  withdrawals: ReferralWithdrawalRow[];
  attributions: ReferralAttributionRow[];
  events: { id: string; kind: string; metadata: Record<string, unknown>; created_at: string }[];
};

function asArray<T>(data: unknown): T[] {
  return Array.isArray(data) ? (data as T[]) : [];
}

function asRecord(data: unknown): Record<string, unknown> | null {
  return data && typeof data === 'object' ? (data as Record<string, unknown>) : null;
}

async function rpcJson(fn: string, args: Record<string, unknown> = {}) {
  const { data, error } = await (
    supabase.rpc as (name: string, params?: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )(fn, args);
  if (error) throw new Error(error.message);
  return data;
}

export const referralAdminService = {
  async overview(): Promise<ReferralAdminOverview> {
    const row = asRecord(await rpcJson('get_referral_admin_overview')) ?? {};
    return {
      pendingApplications: Number(row.pendingApplications ?? 0),
      approvedApplications: Number(row.approvedApplications ?? 0),
      partners: Number(row.partners ?? 0),
      activePartners: Number(row.activePartners ?? 0),
      withdrawalsOpen: Number(row.withdrawalsOpen ?? 0),
      commissionsPendingFcfa: Number(row.commissionsPendingFcfa ?? 0),
      commissionsAvailableFcfa: Number(row.commissionsAvailableFcfa ?? 0),
      withdrawalsPaidFcfa: Number(row.withdrawalsPaidFcfa ?? 0),
    };
  },

  async listApplications(
    status?: ReferralApplicationStatus,
    search?: string,
  ): Promise<ReferralApplication[]> {
    const data = await rpcJson('list_referral_admin_applications', {
      p_status: status ?? null,
      p_search: search?.trim() || null,
    });
    return asArray<ReferralApplication>(data);
  },

  async dossier(input: { applicationId?: string; partnerId?: string }): Promise<ReferralAdminDossier> {
    const data = asRecord(
      await rpcJson('get_referral_admin_dossier', {
        p_application_id: input.applicationId ?? null,
        p_partner_id: input.partnerId ?? null,
      }),
    );
    const stats = asRecord(data?.stats);
    return {
      application: (data?.application as ReferralApplication | null) ?? null,
      partner: asRecord(data?.partner),
      wallet: (data?.wallet as ReferralWallet | null) ?? null,
      stats: {
        clients: Number(stats?.clients ?? 0),
        clicks: Number(stats?.clicks ?? 0),
        purchases: Number(stats?.purchases ?? 0),
      },
      commissions: asArray<ReferralCommissionRow>(data?.commissions),
      withdrawals: asArray<ReferralWithdrawalRow>(data?.withdrawals),
      attributions: asArray<ReferralAttributionRow>(data?.attributions),
      events: asArray(data?.events),
    };
  },

  async listPartners(search?: string): Promise<ReferralPartnerRow[]> {
    return asArray<ReferralPartnerRow>(
      await rpcJson('list_referral_admin_partners', { p_search: search?.trim() || null }),
    );
  },

  async listWithdrawals(status?: ReferralWithdrawalStatus): Promise<ReferralWithdrawalRow[]> {
    return asArray<ReferralWithdrawalRow>(
      await rpcJson('list_referral_admin_withdrawals', { p_status: status ?? null }),
    );
  },

  async listCommissions(partnerId?: string): Promise<ReferralCommissionRow[]> {
    return asArray<ReferralCommissionRow>(
      await rpcJson('list_referral_admin_commissions', { p_partner_id: partnerId ?? null }),
    );
  },

  async review(
    id: string,
    decision: ReferralApplicationStatus,
    reason?: string,
  ): Promise<{ code?: string | null }> {
    const data = asRecord(
      await rpcJson('review_referral_application', {
        p_id: id,
        p_decision: decision,
        p_reason: reason ?? null,
      }),
    );
    return { code: data?.code ? String(data.code) : null };
  },

  async reviewWithdrawal(
    id: string,
    decision: ReferralWithdrawalStatus,
    note?: string,
  ): Promise<void> {
    await rpcJson('admin_review_referral_withdrawal', {
      p_id: id,
      p_decision: decision,
      p_note: note ?? null,
    });
  },

  async blockCommission(id: string, blocked = true): Promise<void> {
    await rpcJson('admin_block_referral_commission', {
      p_id: id,
      p_blocked: blocked,
    });
  },

  async changePartner(clientUserId: string, newPartnerId: string): Promise<void> {
    await rpcJson('admin_change_referral_partner', {
      p_client_user_id: clientUserId,
      p_new_partner_id: newPartnerId,
    });
  },

  async setPartnerActive(id: string, active: boolean): Promise<void> {
    await rpcJson('admin_set_referral_partner_active', { p_id: id, p_active: active });
  },

  async setPayoutVerified(id: string, verified: boolean): Promise<void> {
    await rpcJson('admin_set_referral_payout_verified', { p_id: id, p_verified: verified });
  },
};
