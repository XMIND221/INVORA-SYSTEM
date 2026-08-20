/**
 * Helpers purs — Analytics événement (Phase 10).
 * Aucun calcul financier (pas de prix × vendus). Aucun secret.
 */

import { findLeakedPrivateKeys } from '@/lib/organizer-dashboard';

export const ANALYTICS_PERIODS = ['7d', '30d', 'all'] as const;
export type AnalyticsPeriod = (typeof ANALYTICS_PERIODS)[number];

export const ANALYTICS_PERIOD_LABEL: Record<AnalyticsPeriod, string> = {
  '7d': '7 jours',
  '30d': '30 jours',
  all: 'Depuis le début',
};

export type AnalyticsSalesDay = {
  day: string;
  sold: number;
};

export type AnalyticsOffer = {
  id: string;
  name: string;
  priceFcfa: number;
  quantity: number | null;
  soldCount: number;
  remaining: number | null;
  isActive: boolean;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  ticketingStatus: string | null;
};

export type EventAnalytics = {
  eventId: string;
  title: string;
  status: string;
  startsAt: string | null;
  endsAt: string | null;
  ticketsSold: number;
  ticketsRemaining: number | null;
  capacityTotal: number | null;
  capacityKnown: boolean;
  offersActive: number;
  offersTotal: number;
  ticketsUsed: number;
  ticketsRefunded: number;
  organizerNetFcfa: number | null;
  hasRevenue: boolean;
  isFree: boolean;
  period: AnalyticsPeriod;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  salesByDay: AnalyticsSalesDay[];
  offers: AnalyticsOffer[];
};

export function isAnalyticsPeriod(value: string | null | undefined): value is AnalyticsPeriod {
  return value === '7d' || value === '30d' || value === 'all';
}

export function normalizeAnalyticsPeriod(value: string | null | undefined): AnalyticsPeriod {
  return isAnalyticsPeriod(value) ? value : 'all';
}

/** Début UTC inclusif de la période (null = depuis le début). */
export function analyticsPeriodStartUtc(period: AnalyticsPeriod, now = new Date()): Date | null {
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (period === '7d') return new Date(today.getTime() - 6 * 86_400_000);
  if (period === '30d') return new Date(today.getTime() - 29 * 86_400_000);
  return null;
}

function utcDayKey(d: Date): string {
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, '0');
  const day = String(d.getUTCDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

/** Agrège des timestamps ISO en ventes / jour UTC. */
export function aggregateDailySalesUtc(
  timestamps: Array<string | null | undefined>,
  period: AnalyticsPeriod,
  now = new Date(),
): AnalyticsSalesDay[] {
  const start = analyticsPeriodStartUtc(period, now);
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const counts = new Map<string, number>();

  for (const raw of timestamps) {
    if (!raw) continue;
    const dt = new Date(raw);
    if (Number.isNaN(dt.getTime())) continue;
    const key = utcDayKey(dt);
    const dayDate = new Date(`${key}T00:00:00.000Z`);
    if (start && dayDate < start) continue;
    if (dayDate > today) continue;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }

  if (start) {
    const out: AnalyticsSalesDay[] = [];
    for (let t = start.getTime(); t <= today.getTime(); t += 86_400_000) {
      const key = utcDayKey(new Date(t));
      out.push({ day: key, sold: counts.get(key) ?? 0 });
    }
    return out;
  }

  return [...counts.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([day, sold]) => ({ day, sold }));
}

/**
 * Taux de remplissage. Null si capacité inconnue ou nulle — jamais 0 % inventé.
 */
export function fillRatePercent(
  sold: number,
  capacity: number | null | undefined,
): number | null {
  if (capacity == null || !Number.isFinite(capacity) || capacity <= 0) return null;
  if (!Number.isFinite(sold) || sold < 0) return 0;
  return Math.round((sold / capacity) * 1000) / 10;
}

/** Pourcentage vendu d’une offre. Null si quantité inconnue. */
export function offerSoldPercent(
  sold: number,
  quantity: number | null | undefined,
): number | null {
  return fillRatePercent(sold, quantity);
}

export function formatFillRate(rate: number | null): string {
  if (rate == null) return '—';
  const text = Number.isInteger(rate) ? String(rate) : rate.toFixed(1).replace('.', ',');
  return `${text} %`;
}

const WEEKDAYS_FR = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const WEEKDAYS_SHORT_FR = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];

function parseUtcDay(isoDay: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(isoDay.trim());
  if (!m) return null;
  const dt = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
  return Number.isNaN(dt.getTime()) ? null : dt;
}

export function formatAnalyticsDay(isoDay: string): string {
  const dt = parseUtcDay(isoDay);
  if (!dt) return isoDay;
  return `${WEEKDAYS_SHORT_FR[dt.getUTCDay()]} ${dt.getUTCDate()}`;
}

export function formatAnalyticsDayLong(isoDay: string): string {
  const dt = parseUtcDay(isoDay);
  if (!dt) return isoDay;
  return WEEKDAYS_FR[dt.getUTCDay()] ?? isoDay;
}

export function salesSeriesA11y(
  series: AnalyticsSalesDay[],
  period: AnalyticsPeriod,
): string {
  const periodLabel =
    period === '7d'
      ? 'les 7 derniers jours'
      : period === '30d'
        ? 'les 30 derniers jours'
        : 'toute la période';
  const total = series.reduce((sum, d) => sum + d.sold, 0);
  if (total === 0) return `Aucune vente sur ${periodLabel}.`;
  let peak = series[0] ?? { day: '', sold: 0 };
  for (const d of series) {
    if (d.sold > peak.sold) peak = d;
  }
  const peakLabel = peak.day ? formatAnalyticsDayLong(peak.day) : 'un jour';
  return `Sur ${periodLabel} : ${total} billet${total > 1 ? 's' : ''} vendu${total > 1 ? 's' : ''}. Pic de ventes ${peakLabel} avec ${peak.sold} billet${peak.sold > 1 ? 's' : ''}.`;
}

export function formatAnalyticsDate(iso: string | null | undefined): string {
  if (!iso) return '—';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('fr-FR', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC',
  });
}

export function formatOfferStatus(offer: AnalyticsOffer): string {
  if (!offer.isActive) return 'Inactive';
  if (offer.ticketingStatus === 'draft') return 'Brouillon';
  if (offer.ticketingStatus === 'closed') return 'Fermée';
  return 'En vente';
}

function readInt(value: unknown, fallback = 0): number {
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Math.trunc(Number(value));
  }
  return fallback;
}

function readIntOrNull(value: unknown): number | null {
  if (value == null || value === '') return null;
  if (typeof value === 'number' && Number.isFinite(value)) return Math.trunc(value);
  if (typeof value === 'string' && value.trim() && Number.isFinite(Number(value))) {
    return Math.trunc(Number(value));
  }
  return null;
}

function readText(value: unknown): string | null {
  if (typeof value !== 'string') return null;
  const t = value.trim();
  return t || null;
}

function mapOffer(raw: Record<string, unknown>): AnalyticsOffer | null {
  const id = readText(raw.id);
  if (!id) return null;
  return {
    id,
    name: readText(raw.name) ?? 'Offre',
    priceFcfa: readInt(raw.priceFcfa ?? raw.price_fcfa),
    quantity: readIntOrNull(raw.quantity),
    soldCount: readInt(raw.soldCount ?? raw.sold_count),
    remaining: readIntOrNull(raw.remaining),
    isActive: Boolean(raw.isActive ?? raw.is_active ?? true),
    saleStartsAt: readText(raw.saleStartsAt ?? raw.sale_starts_at),
    saleEndsAt: readText(raw.saleEndsAt ?? raw.sale_ends_at),
    ticketingStatus: readText(raw.ticketingStatus ?? raw.ticketing_status),
  };
}

function mapSalesDay(raw: Record<string, unknown>): AnalyticsSalesDay | null {
  const day = readText(raw.day);
  if (!day) return null;
  return { day, sold: Math.max(0, readInt(raw.sold)) };
}

export function mapEventAnalytics(
  row: Record<string, unknown> | null | undefined,
  period: AnalyticsPeriod,
): EventAnalytics | null {
  if (!row) return null;
  const eventId = readText(row.eventId ?? row.event_id);
  const title = readText(row.title);
  if (!eventId || !title) return null;

  const rawDays = Array.isArray(row.salesByDay)
    ? row.salesByDay
    : Array.isArray(row.sales_by_day)
      ? row.sales_by_day
      : [];
  const rawOffers = Array.isArray(row.offers) ? row.offers : [];

  const capacityKnown = Boolean(row.capacityKnown ?? row.capacity_known ?? false);
  const capacityTotal = capacityKnown ? readIntOrNull(row.capacityTotal ?? row.capacity_total) : null;

  return {
    eventId,
    title,
    status: readText(row.status) ?? 'draft',
    startsAt: readText(row.startsAt ?? row.starts_at),
    endsAt: readText(row.endsAt ?? row.ends_at),
    ticketsSold: readInt(row.ticketsSold ?? row.tickets_sold),
    ticketsRemaining: capacityKnown
      ? readIntOrNull(row.ticketsRemaining ?? row.tickets_remaining)
      : null,
    capacityTotal,
    capacityKnown,
    offersActive: readInt(row.offersActive ?? row.offers_active),
    offersTotal: readInt(row.offersTotal ?? row.offers_total),
    ticketsUsed: readInt(row.ticketsUsed ?? row.tickets_used),
    ticketsRefunded: readInt(row.ticketsRefunded ?? row.tickets_refunded),
    organizerNetFcfa: readIntOrNull(row.organizerNetFcfa ?? row.organizer_net_fcfa),
    hasRevenue: Boolean(row.hasRevenue ?? row.has_revenue ?? false),
    isFree: Boolean(row.isFree ?? row.is_free ?? false),
    period: normalizeAnalyticsPeriod(readText(row.period) ?? period),
    saleStartsAt: readText(row.saleStartsAt ?? row.sale_starts_at),
    saleEndsAt: readText(row.saleEndsAt ?? row.sale_ends_at),
    salesByDay: rawDays
      .filter((x): x is Record<string, unknown> => x != null && typeof x === 'object')
      .map(mapSalesDay)
      .filter((x): x is AnalyticsSalesDay => x != null),
    offers: rawOffers
      .filter((x): x is Record<string, unknown> => x != null && typeof x === 'object')
      .map(mapOffer)
      .filter((x): x is AnalyticsOffer => x != null),
  };
}

export function analyticsPayloadLeaks(row: Record<string, unknown>): string[] {
  const leaks = findLeakedPrivateKeys(row);
  const extra = Object.keys(row).filter((k) =>
    /buyer|email|phone|token|qr|paytech|secret|iban/i.test(k),
  );
  return [...new Set([...leaks, ...extra])];
}

export function formatEventAnalyticsError(error: unknown): string {
  const msg = error instanceof Error ? error.message : String(error ?? '');
  const lower = msg.toLowerCase();
  if (lower.includes('auth_required')) return 'Connectez-vous pour voir les statistiques.';
  if (lower.includes('forbidden') || lower.includes('42501') || lower.includes('permission')) {
    return 'Vous n’avez pas accès aux statistiques de cet événement.';
  }
  if (lower.includes('invalid_period')) return 'Période invalide.';
  if (lower.includes('failed to fetch') || lower.includes('network')) {
    return 'Connexion impossible. Vérifiez votre réseau.';
  }
  return 'Impossible de charger les statistiques. Réessayez.';
}
