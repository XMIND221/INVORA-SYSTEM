import { supabase } from '@/supabase/client';
import { mapTicketTypeRow } from '@/lib/ticket-mapper';
import {
  claimTicketByToken,
  getPublicTicketByToken,
  logTicketDistribution,
} from '@/services/tickets.service';
import type {
  PricingBreakdown,
  PurchasedTicket,
  TicketingStatus,
  VendreAnalyticsSnapshot,
  VendreTicketType,
} from '@/types/vendre';

type RpcPricingQuote = {
  priceFcfa: number;
  visitorFeeFcfa: number;
  totalPerTicketFcfa: number;
  commissionPerTicketFcfa: number;
  organizerNetFcfa: number;
  planCode?: string;
  currency: string;
};

function mapPricingQuote(row: RpcPricingQuote): PricingBreakdown {
  return {
    priceFcfa: row.priceFcfa,
    visitorFeeFcfa: row.visitorFeeFcfa,
    totalFcfa: row.totalPerTicketFcfa,
    commissionFcfa: row.commissionPerTicketFcfa,
    organizerNetFcfa: row.organizerNetFcfa,
    planCode: row.planCode,
    currency: row.currency,
  };
}

/** Devis billet (prix + frais visiteur + total) — calculé côté serveur, jamais côté client. */
export async function fetchPricingFromServer(
  priceFcfa: number,
  eventId?: string,
): Promise<PricingBreakdown> {
  const { data, error } = await (
    supabase.rpc as (
      fn: string,
      args: Record<string, number | string | null>,
    ) => ReturnType<typeof supabase.rpc>
  )('calculate_vendre_pricing_quote', {
    p_price_fcfa: priceFcfa,
    p_quantity: 1,
    p_event_id: eventId ?? null,
  });

  if (!error && data) {
    const row = (Array.isArray(data) ? data[0] : data) as RpcPricingQuote;
    if (row) return mapPricingQuote(row);
  }

  try {
    const { data: fnData, error: fnErr } = await supabase.functions.invoke('calculate-pricing', {
      body: { priceFcfa, eventId },
    });
    if (!fnErr && fnData?.pricing) {
      return mapPricingQuote(fnData.pricing as RpcPricingQuote);
    }
  } catch {
    /* offline */
  }

  throw new Error('pricing_unavailable');
}

async function fetchPublicCatalog(eventKey: string): Promise<{
  eventId: string | null;
  ticketingStatus: TicketingStatus;
  types: VendreTicketType[];
}> {
  const { data, error } = await (
    supabase.rpc as (fn: string, args: Record<string, string>) => ReturnType<typeof supabase.rpc>
  )('list_public_ticket_types', { p_event_key: eventKey });

  if (error) throw error;
  const row = (data ?? {}) as Record<string, unknown>;
  let typesRaw = row.types;
  if (typeof typesRaw === 'string') {
    try {
      typesRaw = JSON.parse(typesRaw) as unknown[];
    } catch {
      typesRaw = [];
    }
  }
  const typesList = (Array.isArray(typesRaw) ? typesRaw : []) as Parameters<typeof mapTicketTypeRow>[0][];

  return {
    eventId: row.eventId ? String(row.eventId) : null,
    ticketingStatus: (String(row.ticketingStatus ?? 'draft')) as TicketingStatus,
    types: typesList.map(mapTicketTypeRow),
  };
}

export async function recordTicketingFunnel(eventId: string, action: 'page_view' | 'cart_add'): Promise<void> {
  await (
    supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
  )('record_ticketing_funnel', { p_event_id: eventId, p_action: action });
}

export const vendreService = {
  async listTicketTypes(eventId: string): Promise<VendreTicketType[]> {
    const catalog = await fetchPublicCatalog(eventId);
    return catalog.types;
  },

  async getTicketingStatus(eventId: string): Promise<TicketingStatus> {
    const catalog = await fetchPublicCatalog(eventId);
    return catalog.ticketingStatus;
  },

  fetchPricing: fetchPricingFromServer,

  async addTicketType(
    eventId: string,
    input: {
      code: string;
      name: string;
      description?: string;
      priceFcfa: number;
      quantity: number | null;
      productKind?: 'billet' | 'pass';
      validFrom?: string;
      validUntil?: string;
      entriesAllowed?: number;
      conditions?: string;
    },
  ): Promise<VendreTicketType> {
    const pricing = await fetchPricingFromServer(input.priceFcfa);
    const { data, error } = await supabase
      .from('ticket_types')
      .insert({
        event_id: eventId,
        code: input.code,
        name: input.name,
        description: input.description,
        price_cents: input.priceFcfa,
        quantity: input.quantity,
        commission_fcfa: pricing.commissionFcfa,
        organizer_net_fcfa: pricing.organizerNetFcfa,
        sold_count: 0,
        is_active: true,
        ticketing_status: 'draft',
        product_kind: input.productKind ?? 'billet',
        valid_from: input.validFrom ?? null,
        valid_until: input.validUntil ?? null,
        entries_allowed: input.entriesAllowed ?? null,
        conditions: input.conditions ?? null,
      })
      .select()
      .single();

    if (error) throw error;
    return mapTicketTypeRow({
      id: data.id,
      eventId: data.event_id,
      code: data.code ?? undefined,
      name: data.name,
      description: data.description ?? undefined,
      priceFcfa: data.price_cents,
      commissionFcfa: data.commission_fcfa ?? undefined,
      organizerNetFcfa: data.organizer_net_fcfa ?? undefined,
      quantity: data.quantity,
      soldCount: data.sold_count,
      isActive: data.is_active,
      ticketingStatus: data.ticketing_status ?? 'draft',
      productKind: data.product_kind ?? 'billet',
    });
  },

  async publishTicketing(eventId: string): Promise<void> {
    await supabase.from('events').update({ ticketing_status: 'published' }).eq('id', eventId);
  },

  async startSale(eventId: string): Promise<void> {
    await supabase.from('events').update({ ticketing_status: 'on_sale' }).eq('id', eventId);
  },

  recordPageView: (eventId: string) => void recordTicketingFunnel(eventId, 'page_view'),
  recordCartAdd: (eventId: string) => void recordTicketingFunnel(eventId, 'cart_add'),

  getPublicTicket: getPublicTicketByToken,

  async claim(token: string, userId: string): Promise<PurchasedTicket | null> {
    await claimTicketByToken(token, userId);
    const view = await getPublicTicketByToken(token);
    return view?.ticket ?? null;
  },

  async reconcileUser(userId: string): Promise<number> {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('reconcile_user_tickets', { p_user_id: userId });
    if (error) throw error;
    return Number(data ?? 0);
  },

  async analytics(eventId: string): Promise<VendreAnalyticsSnapshot> {
    const { data, error } = await (
      supabase.rpc as (fn: string, args: Record<string, unknown>) => ReturnType<typeof supabase.rpc>
    )('get_vendre_ticketing_analytics', { p_event_id: eventId });

    if (error) throw error;
    const row = (data ?? {}) as Record<string, number>;
    return {
      pageViews: Number(row.pageViews ?? 0),
      cartAdds: Number(row.cartAdds ?? 0),
      purchases: Number(row.purchases ?? 0),
      conversionRate: Number(row.conversionRate ?? 0),
      ticketsSold: Number(row.ticketsSold ?? 0),
      ticketsUsed: Number(row.ticketsUsed ?? 0),
      ticketsRefunded: Number(row.ticketsRefunded ?? 0),
      grossRevenueFcfa: Number(row.grossRevenueFcfa ?? 0),
      organizerRevenueFcfa: Number(row.organizerRevenueFcfa ?? 0),
      invoraCommissionFcfa: Number(row.invoraCommissionFcfa ?? 0),
      attendanceRate: Number(row.attendanceRate ?? 0),
    };
  },

  logDistribution: logTicketDistribution,
};
