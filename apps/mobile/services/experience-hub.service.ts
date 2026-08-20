import { supabase } from '@/lib/supabase';
import type { OrganizerEventListItem } from '@/services/events.service';
import type {
  ExperienceHubKpis,
  InviterHubSummary,
  ScannerHubSummary,
  VendreHubSummary,
} from '@/types/experience-hub';
import { fetchScannerHistory, fetchScannerLiveStats } from '@/services/scanner.service';

type MetricsRow = Record<string, unknown>;

function readNum(row: MetricsRow | null | undefined, ...keys: string[]): number {
  if (!row) return 0;
  for (const key of keys) {
    const v = row[key];
    if (v != null && !Number.isNaN(Number(v))) return Number(v);
  }
  return 0;
}

export function buildHubKpis(
  event: OrganizerEventListItem,
  revenueFcfa: number,
  partners: number,
): ExperienceHubKpis {
  const participants =
    event.universe === 'inviter'
      ? event.analytics.invitationsSent
      : event.analytics.ticketsSold;

  return {
    participants,
    invitations: event.analytics.invitationsSent,
    tickets: event.analytics.ticketsSold,
    scans: event.metrics.scans,
    partners,
    revenueFcfa,
  };
}

export async function fetchInviterHubSummary(
  event: OrganizerEventListItem,
  metrics?: MetricsRow | null,
  liveInvitations?: { total: number; sent: number; claimed: number; opened: number } | null,
): Promise<InviterHubSummary> {
  const created = Math.max(
    readNum(metrics, 'invitations_created', 'invitations_sent'),
    liveInvitations?.total ?? 0,
  );
  const sent = Math.max(
    readNum(metrics, 'invitations_sent', 'invitations_created'),
    liveInvitations?.sent ?? 0,
  );
  const opened = Math.max(readNum(metrics, 'invitations_opened'), liveInvitations?.opened ?? 0);
  const claimed = Math.max(readNum(metrics, 'invitations_claimed'), liveInvitations?.claimed ?? 0);
  const used = readNum(metrics, 'invitations_used', 'scans_total');
  const totalAccess = event.metrics.accessesMax || created || sent;
  const remaining = Math.max(0, totalAccess - used);

  return {
    totalAccess,
    used,
    remaining,
    usageRate: sent > 0 ? Math.round((used / sent) * 100) : 0,
    created,
    sent,
    opened,
    claimed,
  };
}

export async function fetchVendreHubSummary(eventId: string): Promise<VendreHubSummary> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('get_vendre_ticketing_analytics', { p_event_id: eventId });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;

  const { count } = await supabase
    .from('ticket_types')
    .select('id', { count: 'exact', head: true })
    .eq('event_id', eventId);

  const { data: eventRow } = await supabase
    .from('events')
    .select('ticketing_status')
    .eq('id', eventId)
    .maybeSingle();

  return {
    ticketsSold: Number(row.ticketsSold ?? 0),
    ticketsUsed: Number(row.ticketsUsed ?? 0),
    grossRevenueFcfa: Number(row.grossRevenueFcfa ?? 0),
    invoraCommissionFcfa: Number(row.invoraCommissionFcfa ?? 0),
    organizerNetFcfa: Number(row.organizerRevenueFcfa ?? 0),
    ticketTypesCount: count ?? 0,
    ticketingStatus: String(eventRow?.ticketing_status ?? 'draft'),
  };
}

export async function fetchScannerHubSummary(eventId: string): Promise<ScannerHubSummary> {
  const [live, history] = await Promise.all([
    fetchScannerLiveStats(eventId),
    fetchScannerHistory(eventId, 1),
  ]);

  const last = history[0];

  const { count: todayCount } = await supabase
    .from('scans')
    .select('id', { count: 'exact', head: true })
    .eq('event_id', eventId)
    .gte('scanned_at', new Date(new Date().setHours(0, 0, 0, 0)).toISOString());

  return {
    scansToday: todayCount ?? live.entered,
    validated: live.entered,
    denied: live.denied,
    lastScanAt: last?.scannedAt ?? null,
    lastScanHolder: last?.holderName ?? null,
    lastScanStatus: last?.displayStatus ?? null,
  };
}

export async function fetchEventMetricsRaw(eventId: string): Promise<MetricsRow | null> {
  const { data, error } = await supabase
    .from('event_metrics')
    .select('*')
    .eq('event_id', eventId)
    .maybeSingle();

  if (error) throw error;
  return (data as MetricsRow | null) ?? null;
}
