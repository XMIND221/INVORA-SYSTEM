import { supabase } from '@/lib/supabase';
import { parseBenefits, TICKET_TYPE_PRESETS, type TicketBenefit } from '@/lib/ticket-type-presets';
import { isDuplicateOfferName } from '@/lib/venue-offer-names';
import { fetchVendrePricingQuote } from '@/services/finance.service';

export type ProductKind = 'billet' | 'pass';

export type TicketTypeRecord = {
  id: string;
  eventId: string;
  code: string;
  name: string;
  description?: string;
  priceFcfa: number;
  commissionFcfa: number;
  organizerNetFcfa: number;
  quantity: number | null;
  soldCount: number;
  remaining: number | null;
  isActive: boolean;
  ticketingStatus: string;
  saleStartsAt: string | null;
  saleEndsAt: string | null;
  benefits: TicketBenefit[];
  sortOrder: number;
  productKind: ProductKind;
  validFrom: string | null;
  validUntil: string | null;
  entriesAllowed: number | null;
  conditions: string | null;
};

export type TicketTypeStats = {
  soldToday: number;
  soldThisWeek: number;
  revenueFcfa: number;
};

export type TicketTypeDetail = TicketTypeRecord & TicketTypeStats;

const TICKET_TYPE_COLUMNS =
  'id, event_id, code, name, description, price_cents, commission_fcfa, organizer_net_fcfa, quantity, sold_count, is_active, ticketing_status, sale_starts_at, sale_ends_at, benefits, sort_order, product_kind, valid_from, valid_until, entries_allowed, conditions';

function mapRow(raw: Record<string, unknown>): TicketTypeRecord {
  const stock = raw.quantity != null ? Number(raw.quantity) : null;
  const sold = Number(raw.sold_count ?? 0);
  return {
    id: String(raw.id),
    eventId: String(raw.event_id),
    code: String(raw.code ?? 'custom'),
    name: String(raw.name ?? 'Billet'),
    description: raw.description != null ? String(raw.description) : undefined,
    priceFcfa: Number(raw.price_cents ?? 0),
    commissionFcfa: Number(raw.commission_fcfa ?? 0),
    organizerNetFcfa: Number(raw.organizer_net_fcfa ?? 0),
    quantity: stock,
    soldCount: sold,
    remaining: stock != null ? Math.max(0, stock - sold) : null,
    isActive: Boolean(raw.is_active ?? true),
    ticketingStatus: String(raw.ticketing_status ?? 'draft'),
    saleStartsAt: raw.sale_starts_at != null ? String(raw.sale_starts_at) : null,
    saleEndsAt: raw.sale_ends_at != null ? String(raw.sale_ends_at) : null,
    benefits: parseBenefits(raw.benefits),
    sortOrder: Number(raw.sort_order ?? 0),
    productKind: raw.product_kind === 'pass' ? 'pass' : 'billet',
    validFrom: raw.valid_from != null ? String(raw.valid_from) : null,
    validUntil: raw.valid_until != null ? String(raw.valid_until) : null,
    entriesAllowed: raw.entries_allowed != null ? Number(raw.entries_allowed) : null,
    conditions: raw.conditions != null ? String(raw.conditions) : null,
  };
}

function startOfTodayIso(): string {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

function startOfWeekIso(): string {
  const d = new Date();
  const day = d.getDay();
  const diff = day === 0 ? 6 : day - 1;
  d.setDate(d.getDate() - diff);
  d.setHours(0, 0, 0, 0);
  return d.toISOString();
}

async function fetchTypeStats(
  eventId: string,
  typeId: string,
  priceFcfa: number,
  soldCount: number,
): Promise<TicketTypeStats> {
  const weekStart = startOfWeekIso();
  const todayStart = startOfTodayIso();

  const [todayRes, weekRes] = await Promise.all([
    supabase
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .eq('ticket_type_id', typeId)
      .eq('payment_status', 'paid')
      .gte('purchased_at', todayStart),
    supabase
      .from('tickets')
      .select('id', { count: 'exact', head: true })
      .eq('event_id', eventId)
      .eq('ticket_type_id', typeId)
      .eq('payment_status', 'paid')
      .gte('purchased_at', weekStart),
  ]);

  if (todayRes.error) throw todayRes.error;
  if (weekRes.error) throw weekRes.error;

  return {
    soldToday: todayRes.count ?? 0,
    soldThisWeek: weekRes.count ?? 0,
    revenueFcfa: soldCount * priceFcfa,
  };
}

export async function listTicketTypes(eventId: string): Promise<TicketTypeRecord[]> {
  const { data, error } = await supabase
    .from('ticket_types')
    .select(TICKET_TYPE_COLUMNS)
    .eq('event_id', eventId)
    .order('sort_order', { ascending: true })
    .order('created_at', { ascending: true });

  if (error) throw error;
  return (data ?? []).map((row) => mapRow(row as Record<string, unknown>));
}

export async function getTicketType(eventId: string, typeId: string): Promise<TicketTypeDetail> {
  const { data, error } = await supabase
    .from('ticket_types')
    .select(TICKET_TYPE_COLUMNS)
    .eq('event_id', eventId)
    .eq('id', typeId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error('ticket_type_not_found');

  const record = mapRow(data as Record<string, unknown>);
  const stats = await fetchTypeStats(eventId, typeId, record.priceFcfa, record.soldCount);
  return { ...record, ...stats };
}

export async function createTicketType(input: {
  eventId: string;
  code: string;
  name: string;
  description?: string;
  priceFcfa: number;
  quantity: number | null;
  benefits?: TicketBenefit[];
  saleStartsAt?: string | null;
  saleEndsAt?: string | null;
  sortOrder?: number;
  isActive?: boolean;
  productKind?: ProductKind;
  validFrom?: string | null;
  validUntil?: string | null;
  entriesAllowed?: number | null;
  conditions?: string | null;
}): Promise<TicketTypeRecord> {
  const existing = await listTicketTypes(input.eventId);
  if (isDuplicateOfferName(existing, input.name)) {
    throw new Error('duplicate_offer_name');
  }
  const pricing = await fetchVendrePricingQuote(input.priceFcfa, input.quantity ?? 1);
  const isActive = input.isActive ?? true;

  const { data, error } = await supabase
    .from('ticket_types')
    .insert({
      event_id: input.eventId,
      code: input.code,
      name: input.name,
      description: input.description ?? null,
      price_cents: input.priceFcfa,
      quantity: input.quantity,
      commission_fcfa: pricing.commissionFcfa,
      organizer_net_fcfa: pricing.organizerNetFcfa,
      is_active: isActive,
      ticketing_status: isActive ? 'published' : 'draft',
      sale_starts_at: input.saleStartsAt ?? null,
      sale_ends_at: input.saleEndsAt ?? null,
      benefits: input.benefits ?? [],
      sort_order: input.sortOrder ?? 0,
      product_kind: input.productKind ?? 'billet',
      valid_from: input.validFrom ?? null,
      valid_until: input.validUntil ?? null,
      entries_allowed: input.entriesAllowed ?? null,
      conditions: input.conditions ?? null,
    })
    .select(TICKET_TYPE_COLUMNS)
    .single();

  if (error) throw error;
  return mapRow(data as Record<string, unknown>);
}

export async function updateTicketType(
  eventId: string,
  typeId: string,
  patch: {
    name?: string;
    description?: string;
    priceFcfa?: number;
    quantity?: number | null;
    benefits?: TicketBenefit[];
    saleStartsAt?: string | null;
    saleEndsAt?: string | null;
    sortOrder?: number;
    productKind?: ProductKind;
    validFrom?: string | null;
    validUntil?: string | null;
    entriesAllowed?: number | null;
    conditions?: string | null;
  },
): Promise<TicketTypeRecord> {
  const existing = await getTicketType(eventId, typeId);

  if (patch.name && isDuplicateOfferName(await listTicketTypes(eventId), patch.name, typeId)) {
    throw new Error('duplicate_offer_name');
  }

  if (patch.priceFcfa != null && patch.priceFcfa !== existing.priceFcfa && existing.soldCount > 0) {
    throw new Error('price_locked_after_sales');
  }

  if (patch.quantity != null && patch.quantity < existing.soldCount) {
    throw new Error('quantity_below_sold');
  }

  const payload: Record<string, unknown> = {
    updated_at: new Date().toISOString(),
  };

  if (patch.name != null) payload.name = patch.name;
  if (patch.description != null) payload.description = patch.description;
  if (patch.priceFcfa != null) payload.price_cents = patch.priceFcfa;
  if (patch.quantity !== undefined) payload.quantity = patch.quantity;
  if (patch.benefits != null) payload.benefits = patch.benefits;
  if (patch.saleStartsAt !== undefined) payload.sale_starts_at = patch.saleStartsAt;
  if (patch.saleEndsAt !== undefined) payload.sale_ends_at = patch.saleEndsAt;
  if (patch.sortOrder != null) payload.sort_order = patch.sortOrder;
  if (patch.productKind != null) payload.product_kind = patch.productKind;
  if (patch.validFrom !== undefined) payload.valid_from = patch.validFrom;
  if (patch.validUntil !== undefined) payload.valid_until = patch.validUntil;
  if (patch.entriesAllowed !== undefined) payload.entries_allowed = patch.entriesAllowed;
  if (patch.conditions !== undefined) payload.conditions = patch.conditions;

  const { data, error } = await supabase
    .from('ticket_types')
    .update(payload)
    .eq('event_id', eventId)
    .eq('id', typeId)
    .select(TICKET_TYPE_COLUMNS)
    .single();

  if (error) throw error;
  return mapRow(data as Record<string, unknown>);
}

export async function duplicateTicketType(
  eventId: string,
  typeId: string,
): Promise<TicketTypeRecord> {
  const source = await getTicketType(eventId, typeId);
  return createTicketType({
    eventId,
    code: source.code === 'custom' ? 'custom' : `${source.code}_copy`,
    name: `${source.name} (copie)`,
    description: source.description,
    priceFcfa: source.priceFcfa,
    quantity: source.quantity ?? 100,
    benefits: source.benefits,
    saleStartsAt: source.saleStartsAt,
    saleEndsAt: source.saleEndsAt,
    sortOrder: source.sortOrder + 1,
    isActive: false,
    productKind: source.productKind,
    validFrom: source.validFrom,
    validUntil: source.validUntil,
    entriesAllowed: source.entriesAllowed,
    conditions: source.conditions,
  });
}

export async function setTicketTypeActive(
  eventId: string,
  typeId: string,
  isActive: boolean,
): Promise<TicketTypeRecord> {
  const { data, error } = await supabase
    .from('ticket_types')
    .update({ is_active: isActive, updated_at: new Date().toISOString() })
    .eq('event_id', eventId)
    .eq('id', typeId)
    .select(TICKET_TYPE_COLUMNS)
    .single();

  if (error) throw error;
  return mapRow(data as Record<string, unknown>);
}

/** Publication réelle d'une offre — is_active est le seul champ vérifié par
 * list_public_ticket_types (visiteur) et create_ticket_checkout (achat) ;
 * ticketing_status est tenu cohérent pour l'affichage mais n'est lu par aucun
 * des deux. Dépublier ramène l'offre en brouillon, jamais un statut fictif. */
export async function publishTicketType(eventId: string, typeId: string): Promise<TicketTypeRecord> {
  const { data, error } = await supabase
    .from('ticket_types')
    .update({ is_active: true, ticketing_status: 'published', updated_at: new Date().toISOString() })
    .eq('event_id', eventId)
    .eq('id', typeId)
    .select(TICKET_TYPE_COLUMNS)
    .single();

  if (error) throw error;
  return mapRow(data as Record<string, unknown>);
}

export async function unpublishTicketType(eventId: string, typeId: string): Promise<TicketTypeRecord> {
  const { data, error } = await supabase
    .from('ticket_types')
    .update({ is_active: false, ticketing_status: 'draft', updated_at: new Date().toISOString() })
    .eq('event_id', eventId)
    .eq('id', typeId)
    .select(TICKET_TYPE_COLUMNS)
    .single();

  if (error) throw error;
  return mapRow(data as Record<string, unknown>);
}

export async function deleteTicketType(eventId: string, typeId: string): Promise<void> {
  const existing = await getTicketType(eventId, typeId);
  if (existing.soldCount > 0) throw new Error('cannot_delete_with_sales');

  const { error } = await supabase
    .from('ticket_types')
    .delete()
    .eq('event_id', eventId)
    .eq('id', typeId);

  if (error) throw error;
}

const STARTER_PACK_CODES = ['standard', 'vip', 'vvip'] as const;

export async function createStarterTicketPack(eventId: string): Promise<TicketTypeRecord[]> {
  const existing = await listTicketTypes(eventId);
  const existingCodes = new Set(existing.map((t) => t.code));
  const created: TicketTypeRecord[] = [];
  let sortOrder = existing.length;

  for (const code of STARTER_PACK_CODES) {
    if (existingCodes.has(code)) continue;
    const preset = TICKET_TYPE_PRESETS.find((p) => p.code === code);
    if (!preset) continue;
    const row = await createTicketType({
      eventId,
      code: preset.code,
      name: preset.name,
      priceFcfa: preset.defaultPriceFcfa,
      quantity: preset.defaultQuantity,
      benefits: preset.benefits,
      sortOrder,
    });
    created.push(row);
    sortOrder += 1;
  }

  return created;
}

export async function moveTicketTypeOrder(
  eventId: string,
  typeId: string,
  direction: 'up' | 'down',
): Promise<void> {
  const types = await listTicketTypes(eventId);
  const index = types.findIndex((t) => t.id === typeId);
  if (index < 0) return;
  const swapIndex = direction === 'up' ? index - 1 : index + 1;
  if (swapIndex < 0 || swapIndex >= types.length) return;

  const current = types[index]!;
  const swap = types[swapIndex]!;
  await Promise.all([
    updateTicketType(eventId, current.id, { sortOrder: swap.sortOrder }),
    updateTicketType(eventId, swap.id, { sortOrder: current.sortOrder }),
  ]);
}

export async function publishEventTicketing(eventId: string): Promise<void> {
  const { error } = await supabase
    .from('events')
    .update({ ticketing_status: 'published' })
    .eq('id', eventId);

  if (error) throw error;
}

export async function startEventTicketingSale(eventId: string): Promise<void> {
  const { error } = await supabase
    .from('events')
    .update({ ticketing_status: 'on_sale' })
    .eq('id', eventId);

  if (error) throw error;
}

export function formatTicketTypeError(e: unknown): string {
  const msg = e instanceof Error ? e.message : String(e);
  if (msg.includes('price_locked_after_sales')) {
    return 'Le prix ne peut plus être modifié après des ventes. Dupliquez le type pour un nouveau tarif.';
  }
  if (msg.includes('quantity_below_sold')) {
    return 'La quantité ne peut pas être inférieure au nombre déjà vendu.';
  }
  if (msg.includes('cannot_delete_with_sales')) {
    return 'Impossible de supprimer un type avec des ventes. Suspendez-le plutôt.';
  }
  if (msg.includes('duplicate_offer_name')) {
    return 'Un accès avec ce nom existe déjà. Renommez-le.';
  }
  if (msg.includes('ticket_type_not_found')) return 'Type de billet introuvable.';
  return 'Enregistrement impossible. Réessayez.';
}
