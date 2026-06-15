import type { HubTicketTypeRow } from '@/types/hub-operations';

export type TicketStatusInput = {
  isActive: boolean;
  sold?: number;
  soldCount?: number;
  stock?: number | null;
  quantity?: number | null;
  remaining?: number | null;
};

export type TicketTierVisual = {
  accent: string;
  soft: string;
  label: string;
};

const TIER_VISUALS: Record<string, TicketTierVisual> = {
  standard: { accent: '#64748B', soft: '#64748B22', label: 'Standard' },
  vip: { accent: '#D4AF37', soft: '#D4AF3722', label: 'VIP' },
  vvip: { accent: '#8B5CF6', soft: '#8B5CF622', label: 'VVIP' },
  early_bird: { accent: '#F59E0B', soft: '#F59E0B22', label: 'Early Bird' },
  sponsor: { accent: '#10B981', soft: '#10B98122', label: 'Sponsor' },
  custom: { accent: '#3B82F6', soft: '#3B82F622', label: 'Personnalisé' },
};

export function tierVisualForCode(code: string): TicketTierVisual {
  return TIER_VISUALS[code] ?? TIER_VISUALS.custom!;
}

export function ticketTypeStatusLabel(type: TicketStatusInput | HubTicketTypeRow): string {
  const sold = ('sold' in type ? type.sold : type.soldCount) ?? 0;
  const stock = ('stock' in type ? type.stock : type.quantity) ?? null;
  const remaining = type.remaining ?? null;
  if (!type.isActive) return 'Suspendu';
  if (stock != null && remaining != null && remaining <= 0) return 'Épuisé';
  if (sold > 0) return 'En vente';
  return 'Prêt';
}

export function formatTicketDateShort(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const dd = String(d.getDate()).padStart(2, '0');
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const yyyy = d.getFullYear();
  return `${dd}/${mm}/${yyyy}`;
}

export function salePeriodLabel(starts: string | null, ends: string | null): string | undefined {
  const start = formatTicketDateShort(starts);
  const end = formatTicketDateShort(ends);
  if (start && end) return `Vente ${start} → ${end}`;
  if (end) return `Fin ${end}`;
  if (start) return `Dès ${start}`;
  return undefined;
}
