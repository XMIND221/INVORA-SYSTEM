import { supabase } from '@/lib/supabase';

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await (
    supabase.rpc as (name: string, params?: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )(fn, args);
  if (error) throw new Error(error.message);
  return data as T;
}

export const SUPER_ADMIN_SECTIONS = [
  { id: 'tableau', title: 'Tableau', hint: 'Compteurs de la plateforme' },
  { id: 'utilisateurs', title: 'Utilisateurs', hint: 'Statuts et comptes' },
  { id: 'evenements', title: 'Événements', hint: 'Publication et suspension' },
  { id: 'credits', title: 'Crédits', hint: 'Journal et ajustement' },
  { id: 'paiements', title: 'Paiements', hint: 'Encaissements PayTech' },
  { id: 'sms', title: 'SMS', hint: 'Envois' },
  { id: 'support', title: 'Support', hint: 'Tickets' },
  { id: 'logs', title: 'Journaux', hint: 'Audit' },
  { id: 'retraits', title: 'Retraits', hint: 'Demandes en attente' },
  { id: 'professionnels', title: 'Professionnels', hint: 'Dossiers établissements' },
  { id: 'parrainage', title: 'Parrainage', hint: 'Candidatures' },
  { id: 'finances', title: 'Finances', hint: '30 derniers jours' },
  { id: 'lieux', title: 'Lieux', hint: 'Établissements publiés' },
  { id: 'transactions', title: 'Transactions', hint: 'Règlements' },
  { id: 'parametres', title: 'Paramètres', hint: 'Web et compte INVORA' },
] as const;

export type SuperAdminSectionId = (typeof SUPER_ADMIN_SECTIONS)[number]['id'];

export type SuperAdminChart = {
  title: string;
  color: string;
  points: { day: string; value: number }[];
};

export type SuperAdminPayload = {
  metrics: { label: string; value: string }[];
  rows: Record<string, unknown>[];
  charts?: SuperAdminChart[];
};

function rowsOf(data: unknown): Record<string, unknown>[] {
  if (Array.isArray(data)) {
    return data.filter((row) => row && typeof row === 'object') as Record<string, unknown>[];
  }
  if (data && typeof data === 'object' && Array.isArray((data as { rows?: unknown }).rows)) {
    return (data as { rows: Record<string, unknown>[] }).rows;
  }
  return [];
}

function num(value: unknown): string {
  const n = Number(value ?? 0);
  return Number.isFinite(n) ? n.toLocaleString('fr-FR') : '0';
}

function dayPoints(raw: unknown, valueKey: string): SuperAdminChart['points'] {
  if (!Array.isArray(raw)) return [];
  const snake = valueKey.replace(/[A-Z]/g, (letter) => `_${letter.toLowerCase()}`);
  return raw.map((row) => {
    const item = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
    const value = item[valueKey] ?? item[snake] ?? 0;
    return { day: String(item.day ?? ''), value: Number(value ?? 0) || 0 };
  });
}

function dashboardCharts(data: Record<string, unknown>): SuperAdminChart[] {
  const charts = (data.charts && typeof data.charts === 'object' ? data.charts : {}) as Record<
    string,
    unknown
  >;
  return [
    { title: 'Affaires (brut)', color: '#C9A227', points: dayPoints(charts.revenue, 'grossFcfa') },
    { title: 'Commissions', color: '#34D399', points: dayPoints(charts.revenue, 'commissionFcfa') },
    { title: 'Paiements réussis', color: '#25D366', points: dayPoints(charts.payments, 'count') },
    { title: 'Nouveaux comptes', color: '#EE8F5F', points: dayPoints(charts.users, 'count') },
    { title: 'Événements créés', color: '#98A1AF', points: dayPoints(charts.events, 'count') },
  ];
}

export async function fetchIsSuperAdmin(): Promise<boolean> {
  const data = await rpc<{ permissions?: string[] }>('get_user_permissions');
  return Array.isArray(data?.permissions) && data.permissions.includes('admin.global');
}

export async function logPlatformAdminLogin(): Promise<void> {
  await rpc('log_platform_admin_login');
}

export async function loadSuperAdminSection(id: SuperAdminSectionId): Promise<SuperAdminPayload> {
  if (id === 'parametres') return { metrics: [], rows: [] };

  if (id === 'tableau') {
    const data = await rpc<Record<string, unknown>>('get_platform_admin_dashboard');
    return {
      metrics: [
        { label: 'Utilisateurs', value: num(data.usersTotal) },
        { label: 'Événements', value: num(data.eventsTotal) },
        { label: 'Événements actifs', value: num(data.eventsActive) },
        { label: 'Terminés', value: num(data.eventsEnded) },
        { label: 'Crédits vendus', value: num(data.creditsSold) },
        { label: 'Crédits consommés', value: num(data.creditsConsumed) },
        { label: 'Crédits en portefeuilles', value: num(data.creditsInWallets) },
        { label: 'Paiements réussis', value: num(data.paymentsSuccess) },
        { label: 'Paiements échoués', value: num(data.paymentsFailed) },
        { label: 'SMS envoyés', value: num(data.smsSent) },
        { label: 'Invitations', value: num(data.invitationsDistributed) },
        { label: 'Sièges scanner', value: num(data.scannerSecuritySeats) },
        { label: 'Sièges faucon', value: num(data.scannerFalconSeats) },
      ],
      rows: [],
      charts: dashboardCharts(data),
    };
  }

  if (id === 'utilisateurs') {
    const data = await rpc('list_platform_admin_users', {
      p_search: null,
      p_status: null,
      p_limit: 40,
      p_offset: 0,
    });
    return { metrics: [], rows: rowsOf(data) };
  }

  if (id === 'evenements') {
    const data = await rpc('list_platform_admin_events', {
      p_search: null,
      p_status: null,
      p_limit: 40,
      p_offset: 0,
    });
    return { metrics: [], rows: rowsOf(data) };
  }

  if (id === 'credits') {
    const data = await rpc('list_platform_admin_credit_ledger', {
      p_user_id: null,
      p_limit: 40,
      p_offset: 0,
    });
    return { metrics: [], rows: rowsOf(data) };
  }

  if (id === 'paiements') {
    const data = await rpc('list_platform_admin_payments', {
      p_status: null,
      p_search: null,
      p_limit: 40,
      p_offset: 0,
    });
    return { metrics: [], rows: rowsOf(data) };
  }

  if (id === 'sms') {
    const data = await rpc('list_platform_admin_sms', {
      p_kind: null,
      p_search: null,
      p_limit: 40,
      p_offset: 0,
    });
    return { metrics: [], rows: rowsOf(data) };
  }

  if (id === 'support') {
    const data = await rpc('list_platform_admin_support_tickets', {
      p_status: null,
      p_category: null,
      p_priority: null,
      p_search: null,
      p_limit: 40,
      p_offset: 0,
    });
    return { metrics: [], rows: rowsOf(data) };
  }

  if (id === 'logs') {
    const data = await rpc('list_platform_admin_audit_logs', {
      p_action_filter: null,
      p_limit: 40,
      p_offset: 0,
    });
    return { metrics: [], rows: rowsOf(data) };
  }

  if (id === 'retraits') {
    const data = await rpc<{ organizer?: Record<string, unknown>[]; partner?: Record<string, unknown>[] }>(
      'list_pending_payouts_admin',
      { p_scope: 'all' },
    );
    const organizer = (data?.organizer ?? []).map((row) => ({ ...row, kind: 'organizer' }));
    const partner = (data?.partner ?? []).map((row) => ({ ...row, kind: 'partner' }));
    return { metrics: [], rows: [...organizer, ...partner] };
  }

  if (id === 'professionnels') {
    const overview = await rpc<Record<string, unknown>>('get_admin_professional_overview');
    const apps = await rpc('list_professional_applications_admin', { p_status: null });
    return {
      metrics: [
        { label: 'En attente', value: num(overview.professionalsPending) },
        { label: 'Approuvés', value: num(overview.professionalsApproved) },
        { label: 'Suspendus', value: num(overview.professionalsSuspended) },
        { label: 'Refusés', value: num(overview.professionalsRejected) },
        { label: 'Lieux publiés', value: num(overview.venuesPublished) },
      ],
      rows: rowsOf(apps),
    };
  }

  if (id === 'parrainage') {
    const overview = await rpc<Record<string, unknown>>('get_referral_admin_overview');
    const apps = await rpc('list_referral_admin_applications', { p_status: null, p_search: null });
    return {
      metrics: [
        { label: 'Candidatures en attente', value: num(overview.pendingApplications) },
        { label: 'Approuvées', value: num(overview.approvedApplications) },
        { label: 'Partenaires', value: num(overview.partners) },
        { label: 'Retraits ouverts', value: num(overview.withdrawalsOpen) },
      ],
      rows: rowsOf(apps),
    };
  }

  if (id === 'finances') {
    const to = new Date();
    const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
    const data = await rpc<Record<string, unknown>>('get_admin_finance_overview', {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
      p_organizer_id: null,
      p_status: null,
    });
    return {
      metrics: [
        { label: 'Volume', value: num(data.volume) },
        { label: 'Brut FCFA', value: num(data.grossFcfa) },
        { label: 'Commission FCFA', value: num(data.commissionFcfa) },
        { label: 'Frais visiteur', value: num(data.visitorFeeFcfa) },
      ],
      rows: [],
      charts: [
        { title: 'Affaires (brut)', color: '#C9A227', points: dayPoints(data.series, 'grossFcfa') },
        { title: 'Commissions', color: '#34D399', points: dayPoints(data.series, 'commissionFcfa') },
        { title: 'Ventes', color: '#EE8F5F', points: dayPoints(data.series, 'volume') },
      ],
    };
  }

  if (id === 'lieux') {
    const data = await rpc('list_venues_admin', { p_status: null });
    return { metrics: [], rows: rowsOf(data) };
  }

  const data = await rpc('list_transactions_admin', {
    p_limit: 40,
    p_offset: 0,
  });
  return { metrics: [], rows: rowsOf(data) };
}

export async function platformAdminSetUserStatus(userId: string, status: 'active' | 'suspended') {
  await rpc('platform_admin_set_user_status', { p_user_id: userId, p_status: status });
}

export async function platformAdminSetEventAction(
  eventId: string,
  action: 'suspend' | 'unsuspend' | 'archive',
) {
  await rpc('platform_admin_set_event_action', { p_event_id: eventId, p_action: action });
}

export async function platformAdminAdjustCredits(userId: string, delta: number, reason: string) {
  await rpc('platform_admin_adjust_credits', {
    p_user_id: userId,
    p_delta: delta,
    p_reason: reason,
  });
}

export async function platformAdminReplySupportTicket(ticketId: string, body: string) {
  await rpc('platform_admin_reply_support_ticket', {
    p_ticket_id: ticketId,
    p_body: body,
    p_status: null,
    p_priority: null,
    p_is_internal: false,
  });
}

export async function reviewProfessionalApplication(
  applicationId: string,
  decision: 'approved' | 'rejected',
) {
  await rpc('review_professional_application', {
    p_application_id: applicationId,
    p_decision: decision,
    p_rejection_reason: decision === 'rejected' ? 'Refusé depuis le super admin INVORA.' : null,
  });
}

export async function reviewReferralApplication(id: string, decision: 'approved' | 'rejected') {
  await rpc('review_referral_application', {
    p_id: id,
    p_decision: decision,
    p_reason: decision === 'rejected' ? 'Refusé depuis le super admin INVORA.' : null,
  });
}

export const HOSTED_WEB_ADMIN_URL = 'https://invora-admin.vercel.app/admin';

export type AdminLiveLine = { label: string; value: string };
export type AdminLiveItem = { title: string; detail: string };

export type AdminSubscriptionDetail = {
  id: string;
  plan: string;
  status: string;
  since: string;
  updated: string;
};

export type AdminLiveOps = {
  subscriptions: AdminLiveLine[];
  subscriptionRows: AdminSubscriptionDetail[];
  credits: AdminLiveLine[];
  platform: AdminLiveLine[];
  alerts: AdminLiveItem[];
  payments: AdminLiveItem[];
  users: AdminLiveItem[];
  events: AdminLiveItem[];
  charts: SuperAdminChart[];
};

function countStatus(rows: { status?: string | null }[], status: string): number {
  return rows.filter((row) => row.status === status).length;
}

export async function loadAdminLiveOps(): Promise<AdminLiveOps> {
  const [dash, subsResult, tickets, payments, users, events] = await Promise.all([
    rpc<Record<string, unknown>>('get_platform_admin_dashboard'),
    supabase
      .from('organizer_subscriptions')
      .select('id, plan_code, status, created_at, updated_at')
      .order('updated_at', { ascending: false }),
    rpc('list_platform_admin_support_tickets', {
      p_status: 'open',
      p_category: null,
      p_priority: null,
      p_search: null,
      p_limit: 8,
      p_offset: 0,
    }),
    rpc('list_platform_admin_payments', {
      p_status: null,
      p_search: null,
      p_limit: 6,
      p_offset: 0,
    }),
    rpc('list_platform_admin_users', {
      p_search: null,
      p_status: null,
      p_limit: 6,
      p_offset: 0,
    }),
    rpc('list_platform_admin_events', {
      p_search: null,
      p_status: null,
      p_limit: 6,
      p_offset: 0,
    }),
  ]);

  const subs = (subsResult.error ? [] : (subsResult.data ?? [])) as {
    id?: string;
    plan_code?: string | null;
    status?: string | null;
    created_at?: string | null;
    updated_at?: string | null;
  }[];
  const active = countStatus(subs, 'active');
  const pastDue = countStatus(subs, 'past_due');
  const toRenew = subs.filter((row) =>
    row.status === 'past_due' || row.status === 'expired' || row.status === 'inactive',
  ).length;

  const openTickets = rowsOf(tickets);
  const failedPayments = rowsOf(payments).filter((row) =>
    ['failed', 'cancelled', 'expired'].includes(String(row.status ?? '')),
  );

  const alerts: AdminLiveItem[] = [
    ...openTickets.map((row) => ({
      title: String(row.subject ?? row.reference ?? 'Ticket support'),
      detail: `Support ouvert · ${String(row.priority ?? row.status ?? '')}`,
    })),
    ...failedPayments.slice(0, 4).map((row) => ({
      title: String(row.reference ?? row.userEmail ?? 'Paiement'),
      detail: `Paiement ${String(row.status ?? '')}`,
    })),
  ];
  if (pastDue > 0) {
    alerts.unshift({
      title: `${pastDue.toLocaleString('fr-FR')} abonnement${pastDue > 1 ? 's' : ''} en retard`,
      detail: 'Statut past_due — à renouveler',
    });
  }

  return {
    subscriptions: [
      { label: 'Actifs', value: num(active) },
      { label: 'En retard', value: num(pastDue) },
      { label: 'À renouveler', value: num(toRenew) },
    ],
    subscriptionRows: subs.map((row) => ({
      id: String(row.id ?? ''),
      plan: String(row.plan_code ?? '—'),
      status: String(row.status ?? '—'),
      since: String(row.created_at ?? ''),
      updated: String(row.updated_at ?? ''),
    })),
    credits: [
      { label: 'Crédits restants', value: num(dash.creditsInWallets) },
      { label: 'Consommés', value: num(dash.creditsConsumed) },
      { label: 'Vendus', value: num(dash.creditsSold) },
    ],
    platform: [
      { label: 'Utilisateurs', value: num(dash.usersTotal) },
      { label: 'Événements', value: num(dash.eventsTotal) },
      { label: 'Événements actifs', value: num(dash.eventsActive) },
      { label: 'Paiements réussis', value: num(dash.paymentsSuccess) },
      { label: 'Paiements échoués', value: num(dash.paymentsFailed) },
      { label: 'SMS envoyés', value: num(dash.smsSent) },
    ],
    alerts,
    payments: rowsOf(payments).map((row) => ({
      title: String(row.userName ?? row.userEmail ?? row.reference ?? 'Paiement'),
      detail: `${num(row.amount)} FCFA · ${String(row.status ?? '')}`,
    })),
    users: rowsOf(users).map((row) => ({
      title: String(row.fullName ?? row.email ?? 'Utilisateur'),
      detail: `${String(row.accountStatus ?? '')} · ${num(row.creditBalance)} crédits`,
    })),
    events: rowsOf(events).map((row) => ({
      title: String(row.title ?? 'Événement'),
      detail: String(row.status ?? ''),
    })),
    charts: dashboardCharts(dash),
  };
}

export async function reviewPayout(row: Record<string, unknown>, action: 'approve' | 'reject') {
  const fn = row.kind === 'partner' ? 'review_partner_withdrawal' : 'review_organizer_payout';
  await rpc(fn, {
    p_request_id: String(row.id),
    p_action: action,
    p_note: null,
  });
}
