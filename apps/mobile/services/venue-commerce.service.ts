/**
 * Ventes / revenus établissement — lit uniquement des tables/RPC existants
 * (finance_settlements, tickets, get_vendre_ticketing_analytics, get_finance_report).
 * Aucune colonne inventée.
 */
import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { fetchVendreHubSummary } from '@/services/experience-hub.service';
import { fetchFinanceReport, type FinanceReportRow } from '@/services/finance.service';
import type { VendreHubSummary } from '@/types/experience-hub';

export type VenueSaleRow = {
  id: string;
  at: string;
  productName: string | null;
  productKind: 'billet' | 'pass' | null;
  buyerLabel: string | null;
  amountFcfa: number | null;
  status: string;
  reference: string | null;
};

export type VenueRevenueBreakdown = {
  /** Nombre de settlements paid */
  paidCount: number;
  ticketPriceTotalFcfa: number;
  visitorFeeTotalFcfa: number;
  grossTotalFcfa: number;
  invoraCommissionTotalFcfa: number;
  /** Somme des paytech_fee non-null uniquement */
  paytechFeeTotalFcfa: number | null;
  /** Nombre de lignes paid sans paytech_fee */
  paytechFeeMissingCount: number;
  venueNetTotalFcfa: number;
  organizerNetTotalFcfa: number;
};

export type VenueSalesBundle = {
  eventId: string;
  analytics: VendreHubSummary;
  reportRows: FinanceReportRow[];
  sales: VenueSaleRow[];
  /** true si la liste vient du rapport finance (sans nom produit) */
  salesFromReportFallback: boolean;
};

function mapTicketSale(raw: Record<string, unknown>): VenueSaleRow {
  const ttRaw = raw.ticket_types;
  const tt = (Array.isArray(ttRaw) ? ttRaw[0] : ttRaw) as Record<string, unknown> | null | undefined;
  const first = raw.buyer_first_name != null ? String(raw.buyer_first_name) : '';
  const last = raw.buyer_last_name != null ? String(raw.buyer_last_name) : '';
  const buyer = `${first} ${last}`.trim();
  const kind = tt?.product_kind === 'pass' ? 'pass' : tt?.product_kind === 'billet' ? 'billet' : null;
  const price =
    tt?.price_cents != null
      ? Number(tt.price_cents)
      : raw.price_cents != null
        ? Number(raw.price_cents)
        : null;

  return {
    id: String(raw.id ?? ''),
    at: String(raw.purchased_at ?? raw.created_at ?? ''),
    productName: tt?.name != null ? String(tt.name) : null,
    productKind: kind,
    buyerLabel: buyer || null,
    amountFcfa: price,
    status: String(raw.payment_status ?? 'unknown'),
    reference: raw.unique_code != null ? String(raw.unique_code) : null,
  };
}

function mapReportSale(row: FinanceReportRow, index: number): VenueSaleRow {
  return {
    id: `report-${row.reference ?? row.at}-${index}`,
    at: row.at,
    productName: null,
    productKind: null,
    buyerLabel: null,
    amountFcfa: row.grossFcfa ?? row.organizerNetFcfa ?? null,
    status: row.status ?? 'unknown',
    reference: row.reference ?? null,
  };
}

const TICKET_BASE =
  'id, created_at, purchased_at, payment_status, buyer_first_name, buyer_last_name, unique_code';

/** Liste des billets/pass vendus pour un établissement (RLS organizer). */
export async function listVenueTicketSales(eventId: string, limit = 100): Promise<VenueSaleRow[]> {
  const withTypes = await supabase
    .from('tickets')
    .select(`${TICKET_BASE}, ticket_types ( name, product_kind, price_cents )`)
    .eq('event_id', eventId)
    .in('payment_status', ['paid', 'refunded'])
    .order('created_at', { ascending: false })
    .limit(limit);

  if (!withTypes.error) {
    return (withTypes.data ?? []).map((row) => mapTicketSale(row as Record<string, unknown>));
  }

  // Fallback sans embed si la jointure PostgREST échoue (FK / schéma)
  const plain = await supabase
    .from('tickets')
    .select(TICKET_BASE)
    .eq('event_id', eventId)
    .in('payment_status', ['paid', 'refunded'])
    .order('created_at', { ascending: false })
    .limit(limit);

  if (plain.error) {
    throw new Error(
      getSupabaseMessage(plain.error) ||
        getSupabaseMessage(withTypes.error) ||
        'Impossible de charger les ventes.',
    );
  }

  return (plain.data ?? []).map((row) => mapTicketSale(row as Record<string, unknown>));
}

/**
 * Agrégats revenus scopés établissement via finance_settlements (RLS organizer).
 * paytech_fee_fcfa : jamais inventé — null si aucune ligne n'en a.
 */
export async function fetchVenueRevenueBreakdown(eventId: string): Promise<VenueRevenueBreakdown> {
  const { data, error } = await supabase
    .from('finance_settlements')
    .select(
      'gross_fcfa, ticket_price_fcfa, visitor_fee_fcfa, invora_commission_fcfa, paytech_fee_fcfa, venue_amount_fcfa, organizer_net_fcfa, payment_status',
    )
    .eq('event_id', eventId)
    .eq('universe', 'vendre');

  if (error) throw new Error(getSupabaseMessage(error) || 'Impossible de charger les revenus.');

  const rows = (data ?? []) as Record<string, unknown>[];
  const paid = rows.filter((r) => String(r.payment_status ?? '') === 'paid');

  let ticketPrice = 0;
  let visitorFee = 0;
  let gross = 0;
  let commission = 0;
  let venueNet = 0;
  let organizerNet = 0;
  let paytechSum = 0;
  let paytechPresent = 0;
  let paytechMissing = 0;

  for (const r of paid) {
    ticketPrice += Number(r.ticket_price_fcfa ?? 0);
    visitorFee += Number(r.visitor_fee_fcfa ?? 0);
    gross += Number(r.gross_fcfa ?? 0);
    commission += Number(r.invora_commission_fcfa ?? 0);
    venueNet += Number(r.venue_amount_fcfa ?? r.organizer_net_fcfa ?? 0);
    organizerNet += Number(r.organizer_net_fcfa ?? 0);
    if (r.paytech_fee_fcfa == null) {
      paytechMissing += 1;
    } else {
      paytechSum += Number(r.paytech_fee_fcfa);
      paytechPresent += 1;
    }
  }

  return {
    paidCount: paid.length,
    ticketPriceTotalFcfa: ticketPrice,
    visitorFeeTotalFcfa: visitorFee,
    grossTotalFcfa: gross,
    invoraCommissionTotalFcfa: commission,
    paytechFeeTotalFcfa: paytechPresent > 0 ? paytechSum : null,
    paytechFeeMissingCount: paytechMissing,
    venueNetTotalFcfa: venueNet,
    organizerNetTotalFcfa: organizerNet,
  };
}

export async function fetchVenueSalesBundle(eventId: string): Promise<VenueSalesBundle> {
  const [analytics, report, ticketSales] = await Promise.all([
    fetchVendreHubSummary(eventId),
    fetchFinanceReport('organizer', eventId),
    listVenueTicketSales(eventId),
  ]);

  let sales = ticketSales;
  let salesFromReportFallback = false;

  if (sales.length === 0 && report.rows.length > 0) {
    sales = report.rows.map(mapReportSale);
    salesFromReportFallback = true;
  }

  return {
    eventId,
    analytics,
    reportRows: report.rows,
    sales,
    salesFromReportFallback,
  };
}
