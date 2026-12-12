import { supabase } from '@/lib/supabase';

/**
 * Service de la console administrateur INVORA.
 * Chaque chiffre affiché vient d’un RPC Supabase protégé par `admin.global`.
 */

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await (
    supabase.rpc as (name: string, params?: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )(fn, args);
  if (error) throw new Error(translateAdminError(error.message, fn));
  return data as T;
}

const ERRORS: Record<string, string> = {
  forbidden: 'Accès refusé : ce compte n’a pas la permission administrateur.',
  permission_denied: 'Accès refusé : ce compte n’a pas la permission administrateur.',
  access_denied: 'Accès refusé : ce compte n’a pas la permission administrateur.',
  insufficient_balance: 'Solde disponible insuffisant pour ce retrait.',
  payout_not_pending: 'Ce retrait a déjà été traité.',
  withdrawal_not_pending: 'Ce retrait a déjà été traité.',
  rejection_reason_required: 'Indiquez un motif d’au moins 3 caractères.',
  body_required: 'Le message est vide.',
  ticket_not_found: 'Ticket introuvable.',
  application_not_found: 'Dossier introuvable.',
  invalid_decision: 'Décision non valide.',
  invalid_action: 'Action non valide.',
};

export function translateAdminError(message: string, fn?: string): string {
  const raw = String(message ?? '');
  if (/could not find the function|function .* does not exist|PGRST202/i.test(raw)) {
    return `Fonction serveur absente${fn ? ` (${fn})` : ''}. La migration de la console admin n’est pas encore appliquée.`;
  }
  for (const [code, label] of Object.entries(ERRORS)) {
    if (raw.includes(code)) return label;
  }
  return raw || 'Erreur inconnue.';
}

export type Row = Record<string, unknown>;

function rowsOf(data: unknown): Row[] {
  if (Array.isArray(data)) return data.filter((row) => row && typeof row === 'object') as Row[];
  if (data && typeof data === 'object' && Array.isArray((data as { rows?: unknown }).rows)) {
    return (data as { rows: Row[] }).rows;
  }
  return [];
}

function totalOf(data: unknown, fallback: number): number {
  const total = Number((data as { total?: unknown } | null)?.total);
  return Number.isFinite(total) ? total : fallback;
}

export function n(value: unknown): number {
  const v = Number(value ?? 0);
  return Number.isFinite(v) ? v : 0;
}

export type Page = { rows: Row[]; total: number };

/* ------------------------------------------------------------------ */
/* Accès                                                               */
/* ------------------------------------------------------------------ */

export async function fetchIsSuperAdmin(): Promise<boolean> {
  const data = await rpc<{ permissions?: string[] }>('get_user_permissions');
  return Array.isArray(data?.permissions) && data.permissions.includes('admin.global');
}

export async function logPlatformAdminLogin(): Promise<void> {
  await rpc('log_platform_admin_login');
}

export const HOSTED_WEB_ADMIN_URL = 'https://invora-admin.vercel.app/admin';

/* ------------------------------------------------------------------ */
/* Compteurs et synthèse                                               */
/* ------------------------------------------------------------------ */

export type ConsoleCounters = {
  users: { total: number; active: number; suspended: number };
  organizers: number;
  professionals: { pending: number; approved: number; suspended: number; rejected: number };
  events: { total: number; active: number; suspended: number; ended: number; draft: number };
  payments: { completed: number; pending: number; anomalies: number };
  payouts: { todo: number; approved: number; paid: number; rejected: number };
  referral: {
    applicationsPending: number;
    applicationsApproved: number;
    applicationsRejected: number;
    partners: number;
    partnersActive: number;
  };
  support: { open: number; inProgress: number; closed: number; urgent: number };
};

function numbers<T extends Record<string, number>>(raw: unknown, keys: (keyof T)[]): T {
  const src = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const out = {} as Record<string, number>;
  for (const key of keys) out[key as string] = n(src[key as string]);
  return out as T;
}

export async function loadConsoleCounters(): Promise<ConsoleCounters> {
  const d = await rpc<Record<string, unknown>>('get_platform_admin_console_counters');
  return {
    users: numbers(d.users, ['total', 'active', 'suspended']),
    organizers: n(d.organizers),
    professionals: numbers(d.professionals, ['pending', 'approved', 'suspended', 'rejected']),
    events: numbers(d.events, ['total', 'active', 'suspended', 'ended', 'draft']),
    payments: numbers(d.payments, ['completed', 'pending', 'anomalies']),
    payouts: numbers(d.payouts, ['todo', 'approved', 'paid', 'rejected']),
    referral: numbers(d.referral, [
      'applicationsPending',
      'applicationsApproved',
      'applicationsRejected',
      'partners',
      'partnersActive',
    ]),
    support: numbers(d.support, ['open', 'inProgress', 'closed', 'urgent']),
  };
}

export type TrendPoint = { day: string; value: number };
export type Trend = { title: string; color: string; points: TrendPoint[] };

function dayPoints(raw: unknown, valueKey: string): TrendPoint[] {
  if (!Array.isArray(raw)) return [];
  return raw.map((row) => {
    const item = (row && typeof row === 'object' ? row : {}) as Record<string, unknown>;
    return { day: String(item.day ?? ''), value: n(item[valueKey]) };
  });
}

export type PlatformDashboard = {
  usersTotal: number;
  eventsTotal: number;
  eventsActive: number;
  eventsEnded: number;
  creditsSold: number;
  creditsConsumed: number;
  creditsInWallets: number;
  paymentsSuccess: number;
  paymentsFailed: number;
  smsSent: number;
  invitationsDistributed: number;
  scannerSecuritySeats: number;
  scannerFalconSeats: number;
  trends: Trend[];
};

export async function loadPlatformDashboard(): Promise<PlatformDashboard> {
  const d = await rpc<Record<string, unknown>>('get_platform_admin_dashboard');
  const charts = (d.charts && typeof d.charts === 'object' ? d.charts : {}) as Record<string, unknown>;
  return {
    usersTotal: n(d.usersTotal),
    eventsTotal: n(d.eventsTotal),
    eventsActive: n(d.eventsActive),
    eventsEnded: n(d.eventsEnded),
    creditsSold: n(d.creditsSold),
    creditsConsumed: n(d.creditsConsumed),
    creditsInWallets: n(d.creditsInWallets),
    paymentsSuccess: n(d.paymentsSuccess),
    paymentsFailed: n(d.paymentsFailed),
    smsSent: n(d.smsSent),
    invitationsDistributed: n(d.invitationsDistributed),
    scannerSecuritySeats: n(d.scannerSecuritySeats),
    scannerFalconSeats: n(d.scannerFalconSeats),
    trends: [
      { title: 'Nouveaux comptes', color: '#EE8F5F', points: dayPoints(charts.users, 'count') },
      { title: 'Événements créés', color: '#98A1AF', points: dayPoints(charts.events, 'count') },
      { title: 'Paiements de crédits réussis', color: '#34D399', points: dayPoints(charts.payments, 'count') },
      { title: 'Crédits vendus', color: '#D4AF37', points: dayPoints(charts.credits, 'count') },
      { title: 'Billetterie encaissée (FCFA)', color: '#C9A227', points: dayPoints(charts.revenue, 'grossFcfa') },
      { title: 'Commission INVORA (FCFA)', color: '#E8C547', points: dayPoints(charts.revenue, 'commissionFcfa') },
    ],
  };
}

/* ------------------------------------------------------------------ */
/* Comptes                                                             */
/* ------------------------------------------------------------------ */

export async function listUsers(status: 'active' | 'suspended' | null, search: string): Promise<Page> {
  const data = await rpc('list_platform_admin_users', {
    p_search: search.trim() || null,
    p_status: status,
    p_limit: 60,
    p_offset: 0,
  });
  const rows = rowsOf(data);
  return { rows, total: totalOf(data, rows.length) };
}

export async function listOrganizers(search: string): Promise<Page> {
  const data = await rpc('list_platform_admin_organizers', {
    p_search: search.trim() || null,
    p_limit: 60,
    p_offset: 0,
  });
  const rows = rowsOf(data);
  return { rows, total: totalOf(data, rows.length) };
}

export async function setUserStatus(userId: string, status: 'active' | 'suspended') {
  await rpc('platform_admin_set_user_status', { p_user_id: userId, p_status: status });
}

export type ProStatus = 'pending' | 'approved' | 'suspended' | 'rejected';

export async function listProfessionalApplications(status: ProStatus): Promise<Row[]> {
  return rowsOf(await rpc('list_professional_applications_admin', { p_status: status }));
}

export async function reviewProfessionalApplication(
  applicationId: string,
  decision: 'approved' | 'rejected' | 'suspended',
  reason?: string | null,
) {
  await rpc('review_professional_application', {
    p_application_id: applicationId,
    p_decision: decision,
    p_rejection_reason: decision === 'rejected' ? (reason ?? '').trim() : null,
  });
}

/** « Compléter » : ouvre un ticket support adressé au demandeur, avec la liste des pièces manquantes. */
export async function requestApplicationCompletion(row: Row, message: string) {
  const email = String(row.resp_email ?? row.email ?? '').trim();
  if (!email) throw new Error('Ce dossier n’a pas d’adresse e-mail : impossible de demander un complément.');
  const name = [row.resp_first_name, row.resp_last_name].filter(Boolean).join(' ').trim();
  await rpc('platform_admin_create_support_ticket', {
    p_subject: `Dossier établissement « ${String(row.establishment_name ?? '')} » : compléments demandés`,
    p_message: message.trim(),
    p_category: 'demande',
    p_priority: 'normal',
    p_user_email: email,
    p_user_name: name || null,
  });
}

/* ------------------------------------------------------------------ */
/* Activité                                                            */
/* ------------------------------------------------------------------ */

export async function listEvents(status: string | null, search: string): Promise<Page> {
  const data = await rpc('list_platform_admin_events', {
    p_search: search.trim() || null,
    p_status: status,
    p_limit: 60,
    p_offset: 0,
  });
  const rows = rowsOf(data);
  return { rows, total: totalOf(data, rows.length) };
}

export async function setEventAction(eventId: string, action: 'suspend' | 'unsuspend' | 'archive') {
  await rpc('platform_admin_set_event_action', { p_event_id: eventId, p_action: action });
}

export type AccessOverview = {
  passesByStatus: Record<string, number>;
  passesByType: Record<string, number>;
  invitationsByStatus: Record<string, number>;
  ticketsByStatus: Record<string, number>;
  metrics: { invitationsSent: number; ticketsSold: number; scansTotal: number };
  scansByResult: Record<string, number>;
  scansLast24h: number;
  alertsBySeverity30d: Record<string, number>;
  recentAlerts: Row[];
  activeScannerSeats: number;
};

function countMap(raw: unknown): Record<string, number> {
  const src = (raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {}) as Record<string, unknown>;
  const out: Record<string, number> = {};
  for (const [key, value] of Object.entries(src)) out[key] = n(value);
  return out;
}

export async function loadAccessOverview(): Promise<AccessOverview> {
  const d = await rpc<Record<string, unknown>>('get_platform_admin_access_overview');
  const m = (d.metrics && typeof d.metrics === 'object' ? d.metrics : {}) as Record<string, unknown>;
  return {
    passesByStatus: countMap(d.passesByStatus),
    passesByType: countMap(d.passesByType),
    invitationsByStatus: countMap(d.invitationsByStatus),
    ticketsByStatus: countMap(d.ticketsByStatus),
    metrics: {
      invitationsSent: n(m.invitationsSent),
      ticketsSold: n(m.ticketsSold),
      scansTotal: n(m.scansTotal),
    },
    scansByResult: countMap(d.scansByResult),
    scansLast24h: n(d.scansLast24h),
    alertsBySeverity30d: countMap(d.alertsBySeverity30d),
    recentAlerts: rowsOf(d.recentAlerts),
    activeScannerSeats: n(d.activeScannerSeats),
  };
}

/* ------------------------------------------------------------------ */
/* Finance                                                             */
/* ------------------------------------------------------------------ */

export type PaymentBucket = 'completed' | 'pending' | 'anomalies';

const PAYMENT_STATUSES: Record<PaymentBucket, string[]> = {
  completed: ['completed'],
  pending: ['pending', 'processing'],
  anomalies: ['failed', 'cancelled', 'expired'],
};

/** Paiements de crédits (payment_transactions), regroupés : encaissé, en attente, anomalies. */
export async function listCreditPayments(bucket: PaymentBucket, search: string): Promise<Page> {
  const pages = await Promise.all(
    PAYMENT_STATUSES[bucket].map((status) =>
      rpc('list_platform_admin_payments', {
        p_status: status,
        p_search: search.trim() || null,
        p_limit: 50,
        p_offset: 0,
      }),
    ),
  );
  const rows = pages
    .flatMap((page) => rowsOf(page))
    .sort((a, b) => String(b.createdAt ?? '').localeCompare(String(a.createdAt ?? '')));
  const total = pages.reduce<number>((sum, page) => sum + totalOf(page, rowsOf(page).length), 0);
  return { rows, total };
}

/** Billetterie (VENDRE) des 30 derniers jours : règlements figés. */
export async function listTicketSettlements(status: 'paid' | 'refunded'): Promise<Row[]> {
  const to = new Date();
  const from = new Date(to.getTime() - 30 * 24 * 60 * 60 * 1000);
  return rowsOf(
    await rpc('list_transactions_admin', {
      p_from: from.toISOString(),
      p_to: to.toISOString(),
      p_status: status,
      p_limit: 60,
      p_offset: 0,
    }),
  );
}

export type FinanceOverview = {
  volume: number;
  grossFcfa: number;
  visitorFeeFcfa: number;
  commissionFcfa: number;
  paytechFeeFcfa: number;
  netInvoraRevenueFcfa: number;
  amountDueProfessionalsFcfa: number;
  refundedCount: number;
  refundedFcfa: number;
  pendingCount: number;
  failedCount: number;
  trends: Trend[];
};

export async function loadFinanceOverview(days = 30): Promise<FinanceOverview> {
  const to = new Date();
  const from = new Date(to.getTime() - days * 24 * 60 * 60 * 1000);
  const d = await rpc<Record<string, unknown>>('get_admin_finance_overview', {
    p_from: from.toISOString(),
    p_to: to.toISOString(),
    p_organizer_id: null,
    p_status: null,
  });
  return {
    volume: n(d.volume),
    grossFcfa: n(d.grossFcfa),
    visitorFeeFcfa: n(d.visitorFeeFcfa),
    commissionFcfa: n(d.commissionFcfa),
    paytechFeeFcfa: n(d.paytechFeeFcfa),
    netInvoraRevenueFcfa: n(d.netInvoraRevenueFcfa),
    amountDueProfessionalsFcfa: n(d.amountDueProfessionalsFcfa),
    refundedCount: n(d.refundedCount),
    refundedFcfa: n(d.refundedFcfa),
    pendingCount: n(d.pendingCount),
    failedCount: n(d.failedCount),
    trends: [
      { title: 'Billetterie encaissée (FCFA)', color: '#C9A227', points: dayPoints(d.series, 'grossFcfa') },
      { title: 'Frais de service visiteurs (FCFA)', color: '#34D399', points: dayPoints(d.series, 'visitorFeeFcfa') },
      { title: 'Ventes', color: '#EE8F5F', points: dayPoints(d.series, 'volume') },
    ],
  };
}

export type CreditSales = {
  paymentsToday: number;
  revenueTodayFcfa: number;
  creditsSoldToday: number;
  paymentsMonth: number;
  revenueMonthFcfa: number;
  creditsSoldMonth: number;
  successfulMonth: number;
  failedMonth: number;
};

export async function loadCreditSales(): Promise<CreditSales> {
  const d = await rpc<Record<string, unknown>>('get_paytech_credit_admin_dashboard');
  return numbers<CreditSales>(d, [
    'paymentsToday',
    'revenueTodayFcfa',
    'creditsSoldToday',
    'paymentsMonth',
    'revenueMonthFcfa',
    'creditsSoldMonth',
    'successfulMonth',
    'failedMonth',
  ]);
}

export type PayoutBucket = 'todo' | 'approved' | 'paid' | 'rejected';

export async function listPayouts(bucket: PayoutBucket): Promise<Row[]> {
  return rowsOf(await rpc('list_platform_admin_payouts', { p_bucket: bucket, p_limit: 100 }));
}

/** Approuver / rejeter / marquer payé, selon l’origine du retrait. */
export async function actOnPayout(row: Row, action: 'approve' | 'reject' | 'paid', note?: string | null) {
  const id = String(row.id);
  const kind = String(row.kind);
  const cleanNote = note?.trim() || null;
  if (kind === 'referral') {
    const decision = action === 'approve' ? 'reviewing' : action === 'paid' ? 'paid' : 'rejected';
    await rpc('admin_review_referral_withdrawal', { p_id: id, p_decision: decision, p_note: cleanNote });
    return;
  }
  if (action === 'paid') {
    await rpc(kind === 'partner' ? 'mark_partner_withdrawal_paid' : 'mark_organizer_payout_paid', {
      p_request_id: id,
      p_provider_ref: cleanNote,
    });
    return;
  }
  await rpc(kind === 'partner' ? 'review_partner_withdrawal' : 'review_organizer_payout', {
    p_request_id: id,
    p_action: action,
    p_note: cleanNote,
  });
}

export async function listCreditLedger(userId: string | null): Promise<Page> {
  const data = await rpc('list_platform_admin_credit_ledger', {
    p_user_id: userId,
    p_limit: 60,
    p_offset: 0,
  });
  const rows = rowsOf(data);
  return { rows, total: totalOf(data, rows.length) };
}

export async function adjustCredits(userId: string, delta: number, reason: string) {
  await rpc('platform_admin_adjust_credits', { p_user_id: userId, p_delta: delta, p_reason: reason });
}

/* ------------------------------------------------------------------ */
/* Partenaires (parrainage)                                            */
/* ------------------------------------------------------------------ */

export type ReferralAppStatus = 'pending' | 'approved' | 'rejected';

export async function listReferralApplications(status: ReferralAppStatus, search: string): Promise<Row[]> {
  return rowsOf(
    await rpc('list_referral_admin_applications', { p_status: status, p_search: search.trim() || null }),
  );
}

export async function reviewReferralApplication(
  id: string,
  decision: 'approved' | 'rejected',
  reason?: string | null,
) {
  await rpc('review_referral_application', {
    p_id: id,
    p_decision: decision,
    p_reason: decision === 'rejected' ? (reason ?? '').trim() || null : null,
  });
}

export async function listReferralPartners(search: string): Promise<Row[]> {
  return rowsOf(await rpc('list_referral_admin_partners', { p_search: search.trim() || null }));
}

export async function setReferralPartnerActive(id: string, active: boolean) {
  await rpc('admin_set_referral_partner_active', { p_id: id, p_active: active });
}

export async function setReferralPayoutVerified(id: string, verified: boolean) {
  await rpc('admin_set_referral_payout_verified', { p_id: id, p_verified: verified });
}

export type ReferralOverview = {
  commissionsPendingFcfa: number;
  commissionsAvailableFcfa: number;
  withdrawalsPaidFcfa: number;
  withdrawalsOpen: number;
};

export async function loadReferralOverview(): Promise<ReferralOverview> {
  const d = await rpc<Record<string, unknown>>('get_referral_admin_overview');
  return numbers<ReferralOverview>(d, [
    'commissionsPendingFcfa',
    'commissionsAvailableFcfa',
    'withdrawalsPaidFcfa',
    'withdrawalsOpen',
  ]);
}

/* ------------------------------------------------------------------ */
/* Support                                                             */
/* ------------------------------------------------------------------ */

export type TicketBucket = 'open' | 'in_progress' | 'closed';

export async function listTickets(bucket: TicketBucket, search: string): Promise<Page> {
  const statuses = bucket === 'closed' ? ['resolved', 'closed'] : [bucket];
  const pages = await Promise.all(
    statuses.map((status) =>
      rpc('list_platform_admin_support_tickets', {
        p_status: status,
        p_category: null,
        p_priority: null,
        p_search: search.trim() || null,
        p_limit: 60,
        p_offset: 0,
      }),
    ),
  );
  const rows = pages.flatMap((page) => rowsOf(page));
  const total = pages.reduce<number>((sum, page) => sum + totalOf(page, rowsOf(page).length), 0);
  return { rows, total };
}

export async function loadTicketDetail(ticketId: string): Promise<Row> {
  return (await rpc<Row>('get_platform_admin_support_ticket_detail', { p_ticket_id: ticketId })) ?? {};
}

/** Répondre : le ticket passe « en cours » s’il était ouvert. */
export async function replyTicket(ticketId: string, body: string, currentStatus: string) {
  await rpc('platform_admin_reply_support_ticket', {
    p_ticket_id: ticketId,
    p_body: body,
    p_status: currentStatus === 'open' ? 'in_progress' : null,
    p_priority: null,
    p_is_internal: false,
  });
}

export async function closeTicket(ticketId: string, note: string) {
  await rpc('platform_admin_update_support_ticket', {
    p_ticket_id: ticketId,
    p_status: 'closed',
    p_resolution_note: note.trim() || null,
    p_priority: null,
  });
}

export async function reopenTicket(ticketId: string) {
  await rpc('platform_admin_update_support_ticket', {
    p_ticket_id: ticketId,
    p_status: 'open',
    p_resolution_note: null,
    p_priority: null,
  });
}

/* ------------------------------------------------------------------ */
/* Système                                                             */
/* ------------------------------------------------------------------ */

export async function listAuditLogs(filter: string | null): Promise<Page> {
  const data = await rpc('list_platform_admin_audit_logs', {
    p_action_filter: filter,
    p_limit: 80,
    p_offset: 0,
  });
  const rows = rowsOf(data);
  return { rows, total: totalOf(data, rows.length) };
}

export type SmsPage = Page & { summary: { sent: number; otp: number; failed: number } };

export async function listSms(): Promise<SmsPage> {
  const data = await rpc<Record<string, unknown>>('list_platform_admin_sms', {
    p_kind: null,
    p_search: null,
    p_limit: 60,
    p_offset: 0,
  });
  const rows = rowsOf(data);
  return {
    rows,
    total: totalOf(data, rows.length),
    summary: numbers(data?.summary, ['sent', 'otp', 'failed']),
  };
}
