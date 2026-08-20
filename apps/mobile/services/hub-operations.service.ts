import { PARTICIPANT_ROLES } from '@/lib/access-types';
import { readEventCoverUrl } from '@/lib/event-row-fields';
import { supabase } from '@/lib/supabase';
import { fetchEventMetricsRaw, fetchVendreHubSummary } from '@/services/experience-hub.service';
import type {
  HubBadgesData,
  HubBilletsData,
  HubDigitalPassesData,
  HubEventSettings,
  HubInvitationsData,
  HubParticipantsData,
  HubTableRow,
  InvitationRoleBreakdown,
} from '@/types/hub-operations';

const ROLE_LABELS: Record<string, string> = Object.fromEntries(
  PARTICIPANT_ROLES.map((r) => [r.code, r.label]),
);

function labelForCode(code: string): string {
  return ROLE_LABELS[code] ?? code.charAt(0).toUpperCase() + code.slice(1);
}

function formatDateLabel(iso: string | null): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('fr-FR', { day: '2-digit', month: 'short', year: 'numeric' });
}

type InvitationRow = {
  status: string | null;
  access_type_code: string | null;
  distributed_at: string | null;
  claimed: boolean | null;
  scanned_at: string | null;
  expires_at: string | null;
  opened_at: string | null;
};

function isExpired(inv: InvitationRow): boolean {
  if (inv.status === 'expired' || inv.status === 'cancelled') return true;
  if (inv.expires_at && new Date(inv.expires_at) < new Date()) return true;
  return false;
}

function isUsed(inv: InvitationRow): boolean {
  return Boolean(inv.scanned_at) || inv.status === 'scanned' || inv.claimed === true;
}

function isScanned(inv: { scanned_at: string | null; status: string | null }): boolean {
  return Boolean(inv.scanned_at) || inv.status === 'scanned';
}

function isActivated(inv: { claimed: boolean | null; status: string | null }): boolean {
  return (
    inv.claimed === true ||
    inv.status === 'claimed' ||
    inv.status === 'opened' ||
    inv.status === 'scanned'
  );
}

function isSent(inv: InvitationRow): boolean {
  return Boolean(inv.distributed_at) || ['distributed', 'opened', 'claimed', 'scanned'].includes(String(inv.status));
}

function isPending(inv: InvitationRow): boolean {
  if (isExpired(inv) || isUsed(inv)) return false;
  return !isSent(inv) || inv.status === 'created' || inv.status === 'opened';
}

export async function fetchHubInvitations(eventId: string): Promise<HubInvitationsData> {
  const [invRes, typesRes, metrics] = await Promise.all([
    supabase
      .from('invitations')
      .select('status, access_type_code, distributed_at, claimed, scanned_at, expires_at, opened_at')
      .eq('event_id', eventId),
    supabase.from('access_types').select('code, label, max_guests').eq('event_id', eventId),
    fetchEventMetricsRaw(eventId),
  ]);

  if (invRes.error) throw invRes.error;
  if (typesRes.error) throw typesRes.error;

  const rows = (invRes.data ?? []) as InvitationRow[];
  const total = rows.length || Number(metrics?.invitations_created ?? metrics?.invitations_sent ?? 0);

  let sent = 0;
  let used = 0;
  let pending = 0;
  let expired = 0;
  let opened = 0;
  let claimed = 0;

  const roleMap = new Map<string, InvitationRoleBreakdown>();

  for (const inv of rows) {
    const code = String(inv.access_type_code ?? 'standard').toLowerCase();
    if (!roleMap.has(code)) {
      roleMap.set(code, { code, label: labelForCode(code), total: 0, sent: 0, used: 0, pending: 0 });
    }
    const bucket = roleMap.get(code)!;
    bucket.total += 1;
    if (isSent(inv)) {
      sent += 1;
      bucket.sent += 1;
    }
    if (isUsed(inv)) {
      used += 1;
      bucket.used += 1;
    }
    if (isPending(inv)) {
      pending += 1;
      bucket.pending += 1;
    }
    if (isExpired(inv)) expired += 1;
    if (inv.opened_at || inv.status === 'opened') opened += 1;
    if (inv.claimed || inv.status === 'claimed') claimed += 1;
  }

  for (const t of typesRes.data ?? []) {
    const code = String((t as { code: string }).code);
    if (!roleMap.has(code)) {
      roleMap.set(code, {
        code,
        label: String((t as { label: string }).label) || labelForCode(code),
        total: 0,
        sent: 0,
        used: 0,
        pending: 0,
      });
    }
  }

  const focusCodes = ['standard', 'vip', 'vvip', 'sponsor', 'partner'];
  const byRole = focusCodes
    .map((code) => roleMap.get(code))
    .filter((r): r is InvitationRoleBreakdown => !!r && r.total > 0);

  const otherRoles = [...roleMap.values()].filter((r) => !focusCodes.includes(r.code));
  byRole.push(...otherRoles);

  if (rows.length === 0 && metrics) {
    sent = Number(metrics.invitations_sent ?? metrics.invitations_created ?? 0);
    used = Number(metrics.invitations_used ?? metrics.scans_total ?? 0);
    opened = Number(metrics.invitations_opened ?? 0);
    claimed = Number(metrics.invitations_claimed ?? 0);
    pending = Math.max(0, sent - used);
  }

  return { total, sent, used, pending, expired, opened, claimed, byRole };
}

const EMPTY_INVITATIONS: HubInvitationsData = {
  total: 0,
  sent: 0,
  used: 0,
  pending: 0,
  expired: 0,
  opened: 0,
  claimed: 0,
  byRole: [],
};

/** Ne bloque pas l'écran Invitations si tables/RPC indisponibles. */
export async function fetchHubInvitationsSafe(eventId: string): Promise<HubInvitationsData> {
  try {
    return await fetchHubInvitations(eventId);
  } catch {
    return EMPTY_INVITATIONS;
  }
}

export async function fetchHubBillets(eventId: string): Promise<HubBilletsData> {
  const [typesRes, ticketsCountRes, vendre] = await Promise.all([
    supabase
      .from('ticket_types')
      .select(
        'id, code, name, price_cents, quantity, sold_count, is_active, sale_starts_at, sale_ends_at, benefits, sort_order',
      )
      .eq('event_id', eventId)
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: true }),
    supabase.from('tickets').select('id', { count: 'exact', head: true }).eq('event_id', eventId),
    fetchVendreHubSummary(eventId),
  ]);

  if (typesRes.error) throw typesRes.error;
  if (ticketsCountRes.error) throw ticketsCountRes.error;

  let totalCapacity = 0;
  let totalSold = 0;

  const types = (typesRes.data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    const stock = row.quantity != null ? Number(row.quantity) : null;
    const sold = Number(row.sold_count ?? 0);
    if (stock != null) totalCapacity += stock;
    totalSold += sold;
    const benefits = Array.isArray(row.benefits) ? row.benefits : [];
    return {
      id: String(row.id),
      code: String(row.code ?? 'custom'),
      name: String(row.name ?? 'Billet'),
      priceFcfa: Number(row.price_cents ?? 0),
      stock,
      sold,
      remaining: stock != null ? Math.max(0, stock - sold) : null,
      isActive: Boolean(row.is_active ?? true),
      saleStartsAt: row.sale_starts_at != null ? String(row.sale_starts_at) : null,
      saleEndsAt: row.sale_ends_at != null ? String(row.sale_ends_at) : null,
      benefitsCount: benefits.filter(
        (b) => b && typeof b === 'object' && (b as Record<string, unknown>).included !== false,
      ).length,
    };
  });

  return {
    types,
    ticketsSold: vendre.ticketsSold,
    ticketsUsed: vendre.ticketsUsed,
    totalCapacity,
    totalSold,
    qrGenerated: ticketsCountRes.count ?? vendre.ticketsSold,
    grossRevenueFcfa: vendre.grossRevenueFcfa,
    invoraCommissionFcfa: vendre.invoraCommissionFcfa,
    organizerNetFcfa: vendre.organizerNetFcfa,
    ticketingStatus: vendre.ticketingStatus,
  };
}

export async function fetchHubParticipants(eventId: string): Promise<HubParticipantsData> {
  const [typesRes, invRes, passRes, eventRes] = await Promise.all([
    supabase.from('access_types').select('code, label, max_guests').eq('event_id', eventId),
    supabase
      .from('invitations')
      .select('access_type_code, status, claimed, scanned_at, distributed_at')
      .eq('event_id', eventId),
    supabase
      .from('universal_passes')
      .select('pass_type, status, access_type_label')
      .eq('event_id', eventId),
    supabase.from('events').select('access_types_config, capacity').eq('id', eventId).maybeSingle(),
  ]);

  if (typesRes.error) throw typesRes.error;
  if (invRes.error) throw invRes.error;
  if (passRes.error) throw passRes.error;
  if (eventRes.error) throw eventRes.error;

  const config = (eventRes.data?.access_types_config ?? {}) as Record<
    string,
    Array<{ code: string; label: string; quantity?: number; enabled?: boolean }>
  >;

  const configured = new Map<string, { label: string; group: 'guest' | 'team'; qty: number }>();

  for (const role of PARTICIPANT_ROLES) {
    configured.set(role.code, { label: role.label, group: role.group, qty: 0 });
  }

  for (const t of typesRes.data ?? []) {
    const row = t as { code: string; label: string; max_guests: number | null; description?: string };
    const code = String(row.code);
    const meta = configured.get(code) ?? {
      label: row.label || labelForCode(code),
      group: row.description === 'team' ? ('team' as const) : ('guest' as const),
      qty: 0,
    };
    meta.qty = Number(row.max_guests ?? meta.qty);
    if (row.label) meta.label = row.label;
    configured.set(code, meta);
  }

  for (const group of ['guest', 'team'] as const) {
    for (const item of config[group] ?? []) {
      if (item.enabled === false) continue;
      const code = String(item.code).toLowerCase();
      const meta = configured.get(code) ?? { label: item.label || labelForCode(code), group, qty: 0 };
      meta.qty = Math.max(meta.qty, Number(item.quantity ?? 0));
      if (item.label) meta.label = item.label;
      configured.set(code, meta);
    }
  }

  const issued = new Map<string, number>();
  const distributed = new Map<string, number>();
  const active = new Map<string, number>();
  const scanned = new Map<string, number>();

  for (const inv of invRes.data ?? []) {
    const code = String((inv as { access_type_code: string }).access_type_code ?? 'standard').toLowerCase();
    const row = inv as InvitationRow;
    issued.set(code, (issued.get(code) ?? 0) + 1);
    if (isSent(row)) {
      distributed.set(code, (distributed.get(code) ?? 0) + 1);
    }
    if (isActivated(row)) {
      active.set(code, (active.get(code) ?? 0) + 1);
    }
    if (isScanned(row)) {
      scanned.set(code, (scanned.get(code) ?? 0) + 1);
    }
  }

  for (const pass of passRes.data ?? []) {
    const label = String((pass as { access_type_label: string }).access_type_label ?? '').toLowerCase();
    const code =
      PARTICIPANT_ROLES.find((r) => label.includes(r.code) || label.includes(r.label.toLowerCase()))?.code ??
      'standard';
    issued.set(code, (issued.get(code) ?? 0) + 1);
    distributed.set(code, (distributed.get(code) ?? 0) + 1);
    const status = String((pass as { status: string }).status ?? '');
    if (status === 'ACTIVE' || status === 'claimed') {
      active.set(code, (active.get(code) ?? 0) + 1);
    }
    if (status === 'used' || status === 'scanned' || status === 'USED') {
      scanned.set(code, (scanned.get(code) ?? 0) + 1);
    }
  }

  const rows = [
    ...PARTICIPANT_ROLES.map((role) => ({
      code: role.code,
      label: configured.get(role.code)?.label ?? role.label,
      group: role.group,
      configured: configured.get(role.code)?.qty ?? 0,
      issued: issued.get(role.code) ?? 0,
      distributed: distributed.get(role.code) ?? 0,
      active: active.get(role.code) ?? 0,
      scanned: scanned.get(role.code) ?? 0,
    })),
    ...[...configured.entries()]
      .filter(([code, meta]) => !PARTICIPANT_ROLES.some((r) => r.code === code) && (meta.qty > 0 || (issued.get(code) ?? 0) > 0))
      .map(([code, meta]) => ({
        code,
        label: meta.label,
        group: meta.group,
        configured: meta.qty,
        issued: issued.get(code) ?? 0,
        distributed: distributed.get(code) ?? 0,
        active: active.get(code) ?? 0,
        scanned: scanned.get(code) ?? 0,
      })),
  ].filter((r) => r.configured > 0 || r.issued > 0);

  return {
    totalConfigured: rows.reduce((s, r) => s + r.configured, 0),
    totalIssued: rows.reduce((s, r) => s + r.issued, 0),
    totalDistributed: rows.reduce((s, r) => s + r.distributed, 0),
    totalScanned: rows.reduce((s, r) => s + r.scanned, 0),
    rows,
  };
}

export async function fetchHubBadges(eventId: string): Promise<HubBadgesData> {
  const [badgesRes, studioRes] = await Promise.all([
    supabase
      .from('team_badges')
      .select('id, badge_reference, holder_name, mission_label, zone_label, is_active, qr_payload')
      .eq('event_id', eventId)
      .order('issued_at', { ascending: false }),
    (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_creative_studio', { p_event_id: eventId }),
  ]);

  if (badgesRes.error) throw badgesRes.error;

  const badges = (badgesRes.data ?? []).map((raw) => {
    const row = raw as Record<string, unknown>;
    return {
      id: String(row.id),
      reference: String(row.badge_reference ?? ''),
      holderName: String(row.holder_name ?? '—'),
      missionLabel: String(row.mission_label ?? '—'),
      zoneLabel: row.zone_label != null ? String(row.zone_label) : null,
      isActive: Boolean(row.is_active ?? true),
      qrPayload: String(row.qr_payload ?? ''),
    };
  });

  const roleCounts = new Map<string, number>();
  for (const b of badges) {
    const key = b.missionLabel || 'Staff';
    roleCounts.set(key, (roleCounts.get(key) ?? 0) + 1);
  }

  const byRole: HubTableRow[] = [...roleCounts.entries()].map(([label, value]) => ({
    id: label,
    label,
    value: String(value),
  }));

  let creativeBadgeAssets = 0;
  if (!studioRes.error && studioRes.data && typeof studioRes.data === 'object') {
    const assets = (studioRes.data as { assets?: Array<{ kind: string }> }).assets ?? [];
    creativeBadgeAssets = assets.filter((a) => String(a.kind).includes('badge')).length;
  }

  return {
    generated: badges.length,
    active: badges.filter((b) => b.isActive).length,
    byRole,
    badges,
    creativeBadgeAssets,
  };
}

export async function fetchHubDigitalPasses(eventId: string): Promise<HubDigitalPassesData> {
  const [digitalRes, universalRes, walletRes] = await Promise.all([
    supabase.from('digital_passes').select('status, pass_type').eq('event_id', eventId),
    supabase.from('universal_passes').select('status, pass_type').eq('event_id', eventId),
    supabase.from('wallet_passes').select('id', { count: 'exact', head: true }).eq('event_id', eventId),
  ]);

  if (digitalRes.error) throw digitalRes.error;
  if (universalRes.error) throw universalRes.error;
  if (walletRes.error) throw walletRes.error;

  const digital = digitalRes.data ?? [];
  const universal = universalRes.data ?? [];

  const countStatus = (rows: Array<{ status: string }>, ...keys: string[]) =>
    rows.filter((r) => keys.includes(String(r.status).toLowerCase())).length;

  const generated = digital.length + universal.length;
  const active =
    countStatus(digital, 'active') + universal.filter((r) => String((r as { status: string }).status) === 'ACTIVE').length;
  const used = countStatus(digital, 'used') + universal.filter((r) => (r as { entry_count?: number }).entry_count).length;
  const expired =
    countStatus(digital, 'expired') +
    universal.filter((r) => String((r as { status: string }).status) === 'EXPIRED').length;
  const cancelled = countStatus(digital, 'cancelled', 'pending');

  const typeMap = new Map<string, number>();
  for (const row of [...digital, ...universal]) {
    const t = String((row as { pass_type: string }).pass_type ?? 'INVITATION');
    typeMap.set(t, (typeMap.get(t) ?? 0) + 1);
  }

  const byType: HubTableRow[] = [...typeMap.entries()].map(([label, value]) => ({
    id: label,
    label,
    value: String(value),
  }));

  return {
    generated,
    active,
    used,
    expired,
    cancelled,
    walletLinked: walletRes.count ?? 0,
    byType,
  };
}

export async function fetchHubEventSettings(eventId: string): Promise<HubEventSettings | null> {
  const { data, error } = await supabase
    .from('events')
    .select(
      'id, title, description, status, universe, visibility, starts_at, location, location_address, cover_url, creative_category, selected_variant_name, creative_status, capacity, creative_kit_ready',
    )
    .eq('id', eventId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as Record<string, unknown>;
  const startsAt = row.starts_at != null ? String(row.starts_at) : null;
  return {
    id: String(row.id),
    title: String(row.title ?? ''),
    status: String(row.status ?? 'draft'),
    universe: String(row.universe ?? 'inviter'),
    visibility: (['private', 'public', 'unlisted'].includes(String(row.visibility))
      ? String(row.visibility)
      : 'private') as HubEventSettings['visibility'],
    dateLabel: formatDateLabel(startsAt),
    startsAt,
    description: row.description != null ? String(row.description) : null,
    location: String(row.location ?? '—'),
    locationAddress: row.location_address != null ? String(row.location_address) : null,
    coverUrl: readEventCoverUrl(row),
    creativeCategory: row.creative_category != null ? String(row.creative_category) : null,
    selectedVariant: row.selected_variant_name != null ? String(row.selected_variant_name) : null,
    creativeStatus: row.creative_status != null ? String(row.creative_status) : null,
    capacity: row.capacity != null ? Number(row.capacity) : null,
    motherCardReady: Boolean(row.creative_kit_ready ?? row.status === 'published'),
  };
}
