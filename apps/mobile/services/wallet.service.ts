import { composeBuyerHolderName } from '@/lib/buyer-identity';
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
import type { EstablishmentType } from '@/types/professional-application';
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
  const eventIds = [...new Set(accesses.map((a) => a.eventId).filter(Boolean))];
  if (eventIds.length === 0) return accesses;

  const { data: events } = await supabase
    .from('events')
    .select('id, cover_url, organizer_id, is_professional_venue, location_address')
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

  const meta = new Map<
    string,
    {
      coverUrl?: string;
      organizerName?: string;
      organizerId?: string;
      isProfessionalVenue: boolean;
      locationAddress?: string;
    }
  >();
  for (const row of events ?? []) {
    const r = row as {
      id: string;
      cover_url: string | null;
      organizer_id: string;
      is_professional_venue?: boolean | null;
      location_address?: string | null;
    };
    meta.set(r.id, {
      coverUrl: r.cover_url ?? undefined,
      organizerName: names.get(r.organizer_id) ?? undefined,
      organizerId: r.organizer_id || undefined,
      isProfessionalVenue: Boolean(r.is_professional_venue),
      locationAddress: r.location_address?.trim() || undefined,
    });
  }

  const venueIds = [...new Set(
    accesses.filter((a) => meta.get(a.eventId)?.isProfessionalVenue).map((a) => a.eventId),
  )];
  const venueType = new Map<string, EstablishmentType>();
  const venueLogo = new Map<string, string>();
  const venuePhone = new Map<string, string>();
  const venueEmail = new Map<string, string>();
  const venueWeb = new Map<string, string>();
  if (venueIds.length > 0) {
    const { getPublishedVenue } = await import('@/services/venue-discovery.service');
    const { parseEstablishmentType } = await import('@/lib/venue-visitor-pass/from-wallet');
    await Promise.all(
      venueIds.map(async (id) => {
        try {
          const venue = await getPublishedVenue(id);
          if (venue?.establishmentType) {
            venueType.set(id, parseEstablishmentType(venue.establishmentType));
          }
          if (venue?.logoUrl?.trim()) venueLogo.set(id, venue.logoUrl.trim());
          if (venue?.contactPhone?.trim()) venuePhone.set(id, venue.contactPhone.trim());
          if (venue?.contactEmail?.trim()) venueEmail.set(id, venue.contactEmail.trim());
          if (venue?.website?.trim()) venueWeb.set(id, venue.website.trim());
        } catch {
          /* lieu retiré d’Explorer : le ticket reste un accès visiteur. */
        }
      }),
    );
  }

  const ticketIds = accesses.filter((a) => a.passKind === 'ticket').map((a) => a.accessId);
  const ticketSnap = new Map<
    string,
    {
      holderName?: string;
      ticketPriceFcfa?: number | null;
      offerValidFrom?: string | null;
      offerValidUntil?: string | null;
      offerConditions?: string | null;
      seatsCount?: number;
      offerName?: string | null;
    }
  >();
  if (ticketIds.length > 0) {
    try {
      const { data: tickets } = await supabase
        .from('tickets')
        .select('id, ticket_type_id, buyer_first_name, buyer_last_name, seats_count')
        .in('id', ticketIds);
      const typeIds = [
        ...new Set(
          (tickets ?? []).map((row) => String((row as { ticket_type_id: string }).ticket_type_id)),
        ),
      ].filter(Boolean);
      const { data: types } = typeIds.length
        ? await supabase
            .from('ticket_types')
            .select('id, price_cents, valid_from, valid_until, conditions, name')
            .in('id', typeIds)
        : { data: [] as Record<string, unknown>[] };
      const typeMap = new Map(
        (types ?? []).map((row) => {
          const r = row as {
            id: string;
            price_cents?: number | null;
            valid_from?: string | null;
            valid_until?: string | null;
            conditions?: string | null;
            name?: string | null;
          };
          return [r.id, r] as const;
        }),
      );
      for (const row of tickets ?? []) {
        const t = row as {
          id: string;
          ticket_type_id: string;
          buyer_first_name?: string | null;
          buyer_last_name?: string | null;
          seats_count?: number | null;
        };
        const typ = typeMap.get(t.ticket_type_id);
        ticketSnap.set(t.id, {
          holderName: composeBuyerHolderName(t.buyer_first_name, t.buyer_last_name),
          ticketPriceFcfa: typ?.price_cents != null ? Number(typ.price_cents) : null,
          offerValidFrom: typ?.valid_from ?? null,
          offerValidUntil: typ?.valid_until ?? null,
          offerConditions: typ?.conditions?.trim() || null,
          seatsCount: t.seats_count != null ? Math.max(1, Number(t.seats_count)) : 1,
          offerName: typ?.name?.trim() || null,
        });
      }
    } catch {
      /* Wallet reste lisible sans snapshot tarif. */
    }
  }

  return accesses.map((a) => {
    const m = meta.get(a.eventId);
    const snap = ticketSnap.get(a.accessId);
    return {
      ...a,
      holderName: snap?.holderName && snap.holderName !== 'Visiteur' ? snap.holderName : a.holderName,
      eventCoverUrl: m?.coverUrl,
      organizerName: m?.organizerName,
      organizerId: m?.organizerId,
      isProfessionalVenue: m?.isProfessionalVenue ?? false,
      establishmentType: venueType.get(a.eventId),
      venueLogoUri: venueLogo.get(a.eventId) ?? null,
      venueContactPhone: venuePhone.get(a.eventId) ?? null,
      venueContactEmail: venueEmail.get(a.eventId) ?? null,
      venueWebsite: venueWeb.get(a.eventId) ?? null,
      accessTypeLabel: snap?.offerName?.trim() || a.accessTypeLabel,
      eventLocation: a.eventLocation || m?.locationAddress,
      ticketPriceFcfa: snap?.ticketPriceFcfa ?? null,
      offerValidFrom: snap?.offerValidFrom ?? null,
      offerValidUntil: snap?.offerValidUntil ?? null,
      offerConditions: snap?.offerConditions ?? null,
      seatsCount: snap?.seatsCount ?? 1,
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
