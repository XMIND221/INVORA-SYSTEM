// @ts-nocheck
/* INVORA · Plan de salle — chiffres affichés, tous dérivés des sièges réellement calculés. */
import { ZONES } from './catalog';
import type { Plan, ZoneId } from './types';

export interface PlanStats {
  capacity: number;
  available: number;
  blocked: number;
  assigned: number;
  guests: number;
  unplaced: number;
  /** Troisième chiffre de l'en-tête (tables, ensembles, rangées…), absent pour « Sans table ». */
  groups: { label: string; value: number } | null;
  zones: { id: ZoneId; label: string; seated: number; seats: number }[];
}

export function planStats(plan: Plan): PlanStats {
  const L = plan.layout, m = plan.meta;
  let groups: PlanStats['groups'] = null;
  if (L.kind === 'grid') groups = { label: L.count ? L.count.label : 'Tables', value: plan.tables.length };
  else if (L.id === 'rows' || L.id === 'classe' || L.kind === 'arc') groups = { label: 'Rangées', value: m.rows };

  const seatsByZone: Partial<Record<ZoneId, number>> = {};
  plan.seats.forEach((q) => { seatsByZone[q.zone] = (seatsByZone[q.zone] || 0) + 1; });
  const zones = ZONES.filter((z) => seatsByZone[z.id]).map((z) => ({
    id: z.id, label: z.label, seated: plan.counts[z.id] || 0, seats: seatsByZone[z.id] || 0
  }));

  return {
    capacity: plan.capacity,
    available: plan.capacity - plan.off,
    blocked: plan.off,
    assigned: plan.assigned,
    guests: plan.guests,
    unplaced: plan.unplaced,
    groups,
    zones
  };
}
