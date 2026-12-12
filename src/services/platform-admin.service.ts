import { supabase } from '@/supabase/client';

export interface PlatformAdminDashboard {
  usersTotal: number;
  eventsTotal: number;
  eventsActive: number;
  eventsEnded: number;
  creditsSold: number;
  creditsConsumed: number;
  creditsInWallets?: number;
  paymentsSuccess: number;
  paymentsFailed: number;
  smsSent: number;
  invitationsDistributed: number;
  scannerSecuritySeats?: number;
  scannerFalconSeats?: number;
  charts: {
    users: { day: string; count: number }[];
    events: { day: string; count: number }[];
    payments: { day: string; count: number }[];
    credits?: { day: string; count: number }[];
    revenue?: { day: string; grossFcfa?: number; commissionFcfa?: number }[];
  };
}

export interface PaginatedRows<T> {
  total: number;
  rows: T[];
}

export interface AdminUserRow {
  id: string;
  fullName: string | null;
  email: string;
  phone: string | null;
  accountStatus: string;
  primaryRole: string;
  createdAt: string;
  creditBalance: number;
  eventsCount: number;
}

export interface AdminUserDetail {
  id: string;
  fullName: string | null;
  email: string;
  phone: string | null;
  accountStatus: string;
  primaryRole: string;
  createdAt: string;
  creditBalance: number;
  events: {
    id: string;
    title: string;
    status: string;
    universe: string;
    startsAt: string | null;
    createdAt: string;
  }[];
  creditHistory: {
    id: string;
    txType: string;
    credits: number;
    balanceAfter: number;
    reason: string | null;
    createdAt: string;
  }[];
}

export interface AdminEventRow {
  id: string;
  title: string;
  famille: string | null;
  subCategory: string | null;
  startsAt: string | null;
  status: string;
  adminSuspended: boolean;
  universe: string;
  guestsCount: number;
  organizerName: string | null;
  organizerEmail: string;
  createdAt: string;
}

export interface AdminEventDetail {
  id: string;
  title: string;
  slug: string;
  status: string;
  adminSuspended: boolean;
  universe: string;
  famille: string | null;
  subCategory: string | null;
  startsAt: string | null;
  endsAt: string | null;
  location: string | null;
  createdAt: string;
  organizer: { id: string; fullName: string | null; email: string; phone: string | null } | null;
  stats: {
    invitationsCreated: number;
    invitationsSent: number;
    invitationsClaimed: number;
    cardsDownloaded: number;
  };
}
export interface AdminCreditRow {
  id: string;
  userId: string;
  userName: string | null;
  userEmail: string;
  txType: string;
  credits: number;
  balanceAfter: number;
  motif: string | null;
  createdAt: string;
}

export interface AdminPaymentRow {
  id: string;
  reference: string;
  userName: string | null;
  userEmail: string;
  amount: number;
  credits: number;
  status: string;
  paymentMethod: string;
  paidAt: string | null;
  createdAt: string;
}

export interface AdminSmsRow {
  id: string;
  phone: string | null;
  status: string;
  kind: string;
  preview: string;
  error: string | null;
  createdAt: string;
}

export interface AdminSupportRow {
  id: string;
  reference: string | null;
  subject: string;
  preview: string;
  category: string;
  priority: string;
  status: string;
  source: string;
  userId: string | null;
  userEmail: string | null;
  userName: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
  messageCount: number;
}

export interface AdminSupportDashboard {
  open: number;
  inProgress: number;
  resolved: number;
  closed: number;
  urgent: number;
  today: number;
  byCategory: Record<string, number>;
}

export interface AdminSupportMessage {
  id: string;
  authorRole: string;
  authorName: string | null;
  body: string;
  isInternal: boolean;
  createdAt: string;
}

export interface AdminSupportTicketDetail {
  id: string;
  reference: string | null;
  subject: string;
  message: string;
  category: string;
  priority: string;
  status: string;
  source: string;
  userEmail: string | null;
  userName: string | null;
  userId: string | null;
  resolutionNote: string | null;
  createdAt: string;
  updatedAt: string;
  lastMessageAt: string;
  user: {
    id: string;
    fullName: string | null;
    email: string;
    phone: string | null;
    accountStatus: string;
  } | null;
  messages: AdminSupportMessage[];
}

export interface AdminAuditRow {
  id: string;
  action: string;
  entityType: string;
  entityId: string | null;
  actorName: string | null;
  actorEmail: string | null;
  metadata: Record<string, unknown> | null;
  createdAt: string;
}

export interface UserPermissionsPayload {
  userId: string;
  primaryRole: string;
  activeRole: string;
  permissions: string[];
}

async function rpc<T>(fn: string, args: Record<string, unknown> = {}): Promise<T> {
  const { data, error } = await supabase.rpc(fn as never, args as never);
  if (error) throw error;
  return data as T;
}

export async function fetchSuperAdminPermissions(): Promise<UserPermissionsPayload | null> {
  const { data, error } = await supabase.rpc('get_user_permissions');
  if (error) throw error;
  const payload = data as unknown as UserPermissionsPayload & { permissions?: string[] };
  if (!payload?.permissions) {
    throw new Error('permissions_missing');
  }
  return {
    userId: payload.userId,
    primaryRole: payload.primaryRole,
    activeRole: payload.activeRole,
    permissions: Array.isArray(payload.permissions) ? payload.permissions : [],
  };
}

export function hasSuperAdminAccess(permissions: string[] | undefined): boolean {
  return !!permissions?.includes('admin.global');
}

export async function logPlatformAdminLogin(): Promise<void> {
  await rpc('log_platform_admin_login');
}

export async function fetchPlatformAdminDashboard(): Promise<PlatformAdminDashboard> {
  return rpc<PlatformAdminDashboard>('get_platform_admin_dashboard');
}

export async function listPlatformAdminUsers(
  search?: string,
  status?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminUserRow>> {
  return rpc('list_platform_admin_users', { p_search: search ?? null, p_status: status ?? null, p_limit: limit, p_offset: offset });
}

export async function getPlatformAdminUserDetail(userId: string): Promise<AdminUserDetail> {
  return rpc<AdminUserDetail>('get_platform_admin_user_detail', { p_user_id: userId });
}

export async function platformAdminSetUserStatus(userId: string, status: 'active' | 'suspended') {
  return rpc('platform_admin_set_user_status', { p_user_id: userId, p_status: status });
}

export async function platformAdminDeleteUser(userId: string) {
  return rpc('platform_admin_delete_user', { p_user_id: userId });
}

export async function listPlatformAdminEvents(
  search?: string,
  status?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminEventRow>> {
  return rpc('list_platform_admin_events', { p_search: search ?? null, p_status: status ?? null, p_limit: limit, p_offset: offset });
}

export async function getPlatformAdminEventDetail(eventId: string): Promise<AdminEventDetail> {
  return rpc<AdminEventDetail>('get_platform_admin_event_detail', { p_event_id: eventId });
}

export async function platformAdminSetEventAction(
  eventId: string,
  action: 'suspend' | 'unsuspend' | 'archive' | 'delete',
) {
  return rpc('platform_admin_set_event_action', { p_event_id: eventId, p_action: action });
}

export async function listPlatformAdminCreditLedger(
  userId?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminCreditRow>> {
  return rpc('list_platform_admin_credit_ledger', { p_user_id: userId ?? null, p_limit: limit, p_offset: offset });
}

export async function platformAdminAdjustCredits(userId: string, delta: number, reason: string) {
  return rpc('platform_admin_adjust_credits', { p_user_id: userId, p_delta: delta, p_reason: reason });
}

export async function listPlatformAdminPayments(
  status?: string,
  search?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminPaymentRow>> {
  return rpc('list_platform_admin_payments', { p_status: status ?? null, p_search: search ?? null, p_limit: limit, p_offset: offset });
}

export async function listPlatformAdminSms(
  kind?: string,
  search?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminSmsRow> & { summary: { sent: number; otp: number; failed: number } }> {
  return rpc('list_platform_admin_sms', { p_kind: kind ?? null, p_search: search ?? null, p_limit: limit, p_offset: offset });
}

export async function fetchPlatformAdminSupportDashboard(): Promise<AdminSupportDashboard> {
  return rpc<AdminSupportDashboard>('get_platform_admin_support_dashboard');
}

export async function listPlatformAdminSupportTickets(
  status?: string,
  category?: string,
  priority?: string,
  search?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminSupportRow>> {
  return rpc('list_platform_admin_support_tickets', {
    p_status: status ?? null,
    p_category: category ?? null,
    p_priority: priority ?? null,
    p_search: search ?? null,
    p_limit: limit,
    p_offset: offset,
  });
}

export async function getPlatformAdminSupportTicketDetail(
  ticketId: string,
): Promise<AdminSupportTicketDetail> {
  return rpc<AdminSupportTicketDetail>('get_platform_admin_support_ticket_detail', {
    p_ticket_id: ticketId,
  });
}

export async function platformAdminReplySupportTicket(
  ticketId: string,
  body: string,
  options?: { status?: string; priority?: string; isInternal?: boolean },
) {
  return rpc('platform_admin_reply_support_ticket', {
    p_ticket_id: ticketId,
    p_body: body,
    p_status: options?.status ?? null,
    p_priority: options?.priority ?? null,
    p_is_internal: options?.isInternal ?? false,
  });
}

export async function platformAdminCreateSupportTicket(input: {
  subject: string;
  message: string;
  category?: string;
  priority?: string;
  userEmail?: string;
  userName?: string;
}) {
  return rpc('platform_admin_create_support_ticket', {
    p_subject: input.subject,
    p_message: input.message,
    p_category: input.category ?? null,
    p_priority: input.priority ?? null,
    p_user_email: input.userEmail ?? null,
    p_user_name: input.userName ?? null,
  });
}

export async function platformAdminUpdateSupportTicket(
  ticketId: string,
  options: { status?: string; priority?: string; resolutionNote?: string },
) {
  return rpc('platform_admin_update_support_ticket', {
    p_ticket_id: ticketId,
    p_status: options.status ?? null,
    p_resolution_note: options.resolutionNote ?? null,
    p_priority: options.priority ?? null,
  });
}

export async function listPlatformAdminAuditLogs(
  actionFilter?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminAuditRow>> {
  return rpc('list_platform_admin_audit_logs', {
    p_action_filter: actionFilter ?? null,
    p_limit: limit,
    p_offset: offset,
  });
}

/* ------------------------------------------------------------------ */
/* Console — compteurs, organisateurs, accès (migration 20261211120001) */
/* ------------------------------------------------------------------ */

function num(v: unknown): number {
  const x = typeof v === 'number' ? v : Number(v);
  return Number.isFinite(x) ? x : 0;
}

function obj(v: unknown): Record<string, unknown> {
  return v && typeof v === 'object' && !Array.isArray(v) ? (v as Record<string, unknown>) : {};
}

function pickNumbers<K extends string>(raw: unknown, keys: readonly K[]): Record<K, number> {
  const src = obj(raw);
  const out = {} as Record<K, number>;
  for (const k of keys) out[k] = num(src[k]);
  return out;
}

function countMap(raw: unknown): Record<string, number> {
  const out: Record<string, number> = {};
  for (const [k, v] of Object.entries(obj(raw))) out[k] = num(v);
  return out;
}

export interface AdminConsoleCounters {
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
}

export async function fetchAdminConsoleCounters(): Promise<AdminConsoleCounters> {
  const d = obj(await rpc<unknown>('get_platform_admin_console_counters'));
  return {
    users: pickNumbers(d.users, ['total', 'active', 'suspended'] as const),
    organizers: num(d.organizers),
    professionals: pickNumbers(d.professionals, ['pending', 'approved', 'suspended', 'rejected'] as const),
    events: pickNumbers(d.events, ['total', 'active', 'suspended', 'ended', 'draft'] as const),
    payments: pickNumbers(d.payments, ['completed', 'pending', 'anomalies'] as const),
    payouts: pickNumbers(d.payouts, ['todo', 'approved', 'paid', 'rejected'] as const),
    referral: pickNumbers(d.referral, [
      'applicationsPending',
      'applicationsApproved',
      'applicationsRejected',
      'partners',
      'partnersActive',
    ] as const),
    support: pickNumbers(d.support, ['open', 'inProgress', 'closed', 'urgent'] as const),
  };
}

export interface AdminOrganizerRow {
  id: string;
  fullName: string | null;
  email: string | null;
  phone: string | null;
  accountStatus: string | null;
  createdAt: string | null;
  eventsCount: number;
  activeEventsCount: number;
  lastEventAt: string | null;
  proStatus: string | null;
  establishmentName: string | null;
}

export async function listPlatformAdminOrganizers(
  search?: string,
  limit = 50,
  offset = 0,
): Promise<PaginatedRows<AdminOrganizerRow>> {
  const d = obj(
    await rpc<unknown>('list_platform_admin_organizers', {
      p_search: search?.trim() || null,
      p_limit: limit,
      p_offset: offset,
    }),
  );
  const rows = Array.isArray(d.rows) ? (d.rows as AdminOrganizerRow[]) : [];
  return { total: num(d.total ?? rows.length), rows };
}

export interface AdminScannerAlert {
  id: string;
  alertKind: string | null;
  severity: string | null;
  message: string | null;
  eventTitle: string | null;
  createdAt: string | null;
}

export interface AdminAccessOverview {
  passesByStatus: Record<string, number>;
  passesByType: Record<string, number>;
  invitationsByStatus: Record<string, number>;
  ticketsByStatus: Record<string, number>;
  metrics: { invitationsSent: number; ticketsSold: number; scansTotal: number };
  scansByResult: Record<string, number>;
  scansLast24h: number;
  alertsBySeverity30d: Record<string, number>;
  recentAlerts: AdminScannerAlert[];
  activeScannerSeats: number;
}

export async function fetchAdminAccessOverview(): Promise<AdminAccessOverview> {
  const d = obj(await rpc<unknown>('get_platform_admin_access_overview'));
  return {
    passesByStatus: countMap(d.passesByStatus),
    passesByType: countMap(d.passesByType),
    invitationsByStatus: countMap(d.invitationsByStatus),
    ticketsByStatus: countMap(d.ticketsByStatus),
    metrics: pickNumbers(d.metrics, ['invitationsSent', 'ticketsSold', 'scansTotal'] as const),
    scansByResult: countMap(d.scansByResult),
    scansLast24h: num(d.scansLast24h),
    alertsBySeverity30d: countMap(d.alertsBySeverity30d),
    recentAlerts: Array.isArray(d.recentAlerts) ? (d.recentAlerts as AdminScannerAlert[]) : [],
    activeScannerSeats: num(d.activeScannerSeats),
  };
}

/** Message français pour les erreurs RPC admin. */
export function adminErrorMessage(err: unknown): string {
  let raw = '';
  if (err instanceof Error) raw = err.message;
  else if (err && typeof err === 'object' && 'message' in err) raw = String(err.message);
  else if (typeof err === 'string') raw = err;
  if (/access_denied|permission_denied|forbidden/i.test(raw)) {
    return 'Accès refusé : ce compte n’a pas la permission administrateur.';
  }
  if (/could not find the function|does not exist|PGRST202/i.test(raw)) {
    return 'Fonction serveur absente : la migration correspondante n’est pas appliquée.';
  }
  if (/failed to fetch|network/i.test(raw)) return 'Connexion impossible. Vérifiez le réseau puis réessayez.';
  return raw || 'Erreur inconnue.';
}

/* ------------------------------------------------------------------ */
/* Sécurité & fraude (migration 20261212120001)                        */
/* ------------------------------------------------------------------ */

export type FraudSeverity = 'critical' | 'high' | 'medium' | 'low';
export type FraudCategory =
  | 'comptes'
  | 'invitations'
  | 'acces'
  | 'paiements'
  | 'credits'
  | 'parrainage'
  | 'securite';

export interface FraudItem {
  title: string;
  subtitle: string | null;
  value: string | null;
  at: string | null;
  refType: 'user' | 'event' | null;
  refId: string | null;
}

export interface FraudDetector {
  id: string;
  category: FraudCategory;
  severity: FraudSeverity;
  count: number;
  label: string;
  description: string;
  action: string;
  items: FraudItem[];
}

export interface FraudCenter {
  generatedAt: string;
  periodDays: number;
  riskScore: number;
  detectors: FraudDetector[];
}

export async function fetchFraudCenter(days = 30): Promise<FraudCenter> {
  const d = obj(await rpc<unknown>('get_platform_admin_fraud_center', { p_days: days }));
  const detectors = Array.isArray(d.detectors) ? (d.detectors as FraudDetector[]) : [];
  return {
    generatedAt: String(d.generatedAt ?? ''),
    periodDays: num(d.periodDays),
    riskScore: num(d.riskScore),
    detectors: detectors.map((x) => ({
      ...x,
      count: num(x.count),
      items: Array.isArray(x.items) ? x.items : [],
    })),
  };
}

export interface SecurityAdmin {
  userId: string;
  email: string | null;
  fullName: string | null;
  role: string;
  isActive: boolean;
  accountStatus: string | null;
  lastLoginAt: string | null;
}

export interface SecurityAuditEntry {
  action?: string;
  entityType?: string | null;
  entityId?: string | null;
  email: string | null;
  fullName: string | null;
  at: string;
  metadata: Record<string, unknown> | null;
}

export interface SecurityOverview {
  periodDays: number;
  admins: SecurityAdmin[];
  adminLogins: SecurityAuditEntry[];
  sensitiveActions: SecurityAuditEntry[];
  deniedTotal: number;
  deniedSeries: { day: string; count: number }[];
  rolesActive: Record<string, number>;
  authByChannel: Record<string, number>;
  otpTotal: number;
  otpFailed: number;
  devicesActive24h: number;
  newUsers: number;
}

export async function fetchSecurityOverview(days = 7): Promise<SecurityOverview> {
  const d = obj(await rpc<unknown>('get_platform_admin_security_overview', { p_days: days }));
  const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  return {
    periodDays: num(d.periodDays),
    admins: arr<SecurityAdmin>(d.admins),
    adminLogins: arr<SecurityAuditEntry>(d.adminLogins),
    sensitiveActions: arr<SecurityAuditEntry>(d.sensitiveActions),
    deniedTotal: num(d.deniedTotal),
    deniedSeries: arr<{ day: string; count: unknown }>(d.deniedSeries).map((r) => ({
      day: String(r.day),
      count: num(r.count),
    })),
    rolesActive: countMap(d.rolesActive),
    authByChannel: countMap(d.authByChannel),
    otpTotal: num(d.otpTotal),
    otpFailed: num(d.otpFailed),
    devicesActive24h: num(d.devicesActive24h),
    newUsers: num(d.newUsers),
  };
}

export type LiveFeedKind = 'signup' | 'event' | 'scan' | 'payment' | 'claim' | 'security';

export interface LiveFeedItem {
  kind: LiveFeedKind;
  at: string;
  title: string;
  detail: string | null;
  result?: string | null;
  refType: 'user' | 'event' | null;
  refId: string | null;
}

export async function fetchLiveFeed(limit = 60): Promise<LiveFeedItem[]> {
  const d = await rpc<unknown>('get_platform_admin_live_feed', { p_limit: limit });
  return Array.isArray(d) ? (d as LiveFeedItem[]) : [];
}
