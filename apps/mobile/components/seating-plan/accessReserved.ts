import { officialAccessByCode, officialAccessName } from '@/lib/access-catalog/accessTheme';
import type { AccessTypeItem } from '@/lib/access-types';
import {
  LAYOUT_BY,
  effectiveMode,
  normalizeConfig,
  zoneActive,
  type LayoutId,
  type Plan,
  type PlanSeat,
  type PlannerConfig,
  type SetZoneId,
} from '@/modules/seating-plan';

export type ReservedRole = {
  code: string;
  label: string;
  quantity: number;
  group: 'guest' | 'team';
  color: string;
  fill: string;
  level: number;
};

export type AccessPaint = {
  code: string;
  label: string;
  color: string;
  fill: string;
};

/** Zone moteur (proximité scène) selon le type d’accès — pas un lieu. */
const ENGINE_ZONE_BY_CODE: Record<string, SetZoneId | 'std'> = {
  vip: 'vip',
  vvip: 'vip',
  conferencier: 'vip',
  loge: 'loge',
  jury: 'loge',
  autorite: 'loge',
  press: 'presse',
  photographer: 'presse',
  videographer: 'presse',
  pmr: 'pmr',
};

/** Zone pack officielle → même logique que les salles (VIP devant, presse à part, tribune en loge). */
const ENGINE_ZONE_BY_PACK: Record<string, SetZoneId | 'std'> = {
  VIP: 'vip',
  PRESTIGE: 'vip',
  SCÈNE: 'vip',
  PRESSE: 'presse',
  RÉGIE: 'presse',
  TRIBUNE: 'loge',
  JURY: 'loge',
};

export function engineZoneForAccess(code: string, layout: LayoutId): SetZoneId | 'std' {
  const official = officialAccessByCode(code);
  const raw = ENGINE_ZONE_BY_CODE[code] ?? (official?.zone ? ENGINE_ZONE_BY_PACK[official.zone] : undefined) ?? 'std';
  if (raw === 'std') return 'std';
  if (!zoneActive(raw, layout)) return raw === 'loge' ? 'vip' : 'std';
  return raw;
}

export function placementHintForAccess(code: string, layout: LayoutId): string {
  const zone = engineZoneForAccess(code, layout);
  if (zone === 'vip') return 'Près de la scène';
  if (zone === 'presse') return 'À part';
  if (zone === 'loge') return 'Loges';
  if (zone === 'pmr') return 'Accès PMR';
  return 'Selon la disposition';
}

export function reservedRoleFromAccess(role: AccessTypeItem): ReservedRole {
  const official = officialAccessByCode(role.code);
  return {
    code: role.code,
    label: officialAccessName(role.code) ?? role.label,
    quantity: Math.max(0, role.quantity),
    group: role.group,
    color: official?.color ?? official?.tokens.dot ?? '#C48A4A',
    fill: official?.tokens.passBg?.[1] ?? '#3A3228',
    level: official?.level ?? 1,
  };
}

/** Invités activés à la création — l’équipe n’a pas de place dans le plan de salle. */
export function eventReservedRoles(roles: AccessTypeItem[]): ReservedRole[] {
  return roles
    .filter((r) => r.group === 'guest' && r.quantity > 0)
    .map(reservedRoleFromAccess);
}

export function sanitizeReserved(raw?: Record<string, number> | null): Record<string, number> {
  const out: Record<string, number> = {};
  if (!raw) return out;
  for (const [code, n] of Object.entries(raw)) {
    const v = Math.round(Number(n));
    if (!code || !Number.isFinite(v) || v <= 0) continue;
    out[code] = v;
  }
  return out;
}

export function seedReserved(roles: ReservedRole[]): Record<string, number> {
  const out: Record<string, number> = {};
  for (const r of roles) {
    const v = Math.round(Number(r.quantity));
    if (Number.isFinite(v) && v > 0) out[r.code] = v;
  }
  return out;
}

export function guestSeatTotal(roles: AccessTypeItem[]): number {
  return roles
    .filter((r) => r.group === 'guest' && r.quantity > 0)
    .reduce((s, r) => s + r.quantity, 0);
}

export function zonesFromReserved(reserved: Record<string, number>, layout: LayoutId): PlannerConfig['zones'] {
  const z: PlannerConfig['zones'] = { vip: 0, loge: 0, presse: 0, pmr: 0 };
  for (const [code, n] of Object.entries(reserved)) {
    const ez = engineZoneForAccess(code, layout);
    if (ez !== 'std') z[ez] += Math.max(0, Math.round(n));
  }
  return z;
}

export function reservedSum(reserved: Record<string, number>): number {
  return Object.values(reserved).reduce((s, n) => {
    const v = Number(n);
    return s + (Number.isFinite(v) && v > 0 ? v : 0);
  }, 0);
}

export function tagSeatsByAccess(
  seats: PlanSeat[],
  roles: ReservedRole[],
  reserved: Record<string, number>,
  layout: LayoutId,
): Map<string, AccessPaint> {
  const buckets: Record<string, PlanSeat[]> = { vip: [], loge: [], presse: [], pmr: [], std: [] };
  for (const s of seats) {
    const bucket = buckets[s.zone] ?? buckets.std;
    bucket!.push(s);
  }
  const paint = new Map<string, AccessPaint>();
  const cursor: Record<string, number> = { vip: 0, loge: 0, presse: 0, pmr: 0, std: 0 };
  for (const role of roles) {
    const n = Math.max(0, Math.round(reserved[role.code] ?? 0));
    if (n <= 0) continue;
    const zone = engineZoneForAccess(role.code, layout);
    const list = buckets[zone] ?? [];
    let i = cursor[zone] ?? 0;
    for (let k = 0; k < n && i < list.length; k += 1, i += 1) {
      const seat = list[i];
      if (!seat) break;
      paint.set(seat.id, { code: role.code, label: role.label, color: role.color, fill: role.fill });
    }
    cursor[zone] = i;
  }
  return paint;
}

/** Cadre d’un type : même disposition / tables, sans dépasser le quota réservé. */
export function configForReservedPage(base: PlannerConfig, code: string, qty: number): PlannerConfig {
  const n = Math.max(1, Math.round(qty));
  const zone = engineZoneForAccess(code, base.layout);
  const L = LAYOUT_BY[base.layout];
  const p = base.params[base.layout];
  const tableCap = L?.count && p ? p.count * Math.max(1, p.per) : n;
  const cap = effectiveMode(base) === 'tables' && L?.count ? Math.max(n, tableCap) : n;
  const zones: PlannerConfig['zones'] = { vip: 0, loge: 0, presse: 0, pmr: 0 };
  if (zone !== 'std') zones[zone] = cap;
  return normalizeConfig({
    ...base,
    venue: 'free',
    guests: cap,
    zones,
  });
}

function fillGroups(qty: number, caps: number[]): number[] {
  const sizes = caps.map(() => 0);
  let left = Math.max(0, qty);
  for (let i = 0; i < caps.length && left > 0; i++) {
    const take = Math.min(caps[i] ?? 0, left);
    sizes[i] = take;
    left -= take;
  }
  return sizes;
}

/** Garde toutes les tables ; les sièges ne dépassent pas le quota (remplissage table par table). */
export function arrangeReservedPlan(plan: Plan, qty: number): Plan {
  const n = Math.max(0, Math.round(qty));
  const live = plan.seats.filter((s) => s.state !== 'off');
  const groupIds =
    plan.tables.length > 0
      ? plan.tables.map((t) => t.id)
      : [...new Set(live.map((s) => s.group).filter((g): g is string => Boolean(g)))];

  if (groupIds.length === 0) {
    const seats = live.slice(0, n).map((s, i) => ({ ...s, short: i + 1, state: 'assigned' as const }));
    return { ...plan, seats, bands: [], labels: [], capacity: seats.length, assigned: seats.length, free: 0 };
  }

  const byGroup = new Map<string, PlanSeat[]>();
  for (const s of live) {
    const g = s.group ?? groupIds[0]!;
    const list = byGroup.get(g) ?? [];
    list.push(s);
    byGroup.set(g, list);
  }
  const caps = groupIds.map((g) => byGroup.get(g)?.length ?? 0);
  const sizes = fillGroups(n, caps);
  const seats: PlanSeat[] = [];
  let num = 1;
  groupIds.forEach((g, i) => {
    const list = byGroup.get(g) ?? [];
    list.slice(0, sizes[i]).forEach((s) => {
      seats.push({ ...s, short: num, state: 'assigned' });
      num += 1;
    });
  });
  return {
    ...plan,
    seats,
    bands: [],
    labels: [],
    capacity: seats.length,
    assigned: seats.length,
    free: 0,
  };
}

/** T1 : 1…n — T2 continue, T3 continue, etc. */
export function numberSeatsSequentially(plan: Plan): Plan {
  if (plan.seats.length === 0) return plan;
  const byGroup = new Map<string, PlanSeat[]>();
  for (const s of plan.seats) {
    const g = s.group ?? s.id;
    const list = byGroup.get(g) ?? [];
    list.push(s);
    byGroup.set(g, list);
  }
  const order =
    plan.tables.length > 0 ? plan.tables.map((t) => t.id) : [...byGroup.keys()];
  let num = 1;
  const next = new Map<string, number>();
  for (const id of order) {
    const list = byGroup.get(id);
    if (!list) continue;
    for (const s of list) {
      next.set(s.id, num);
      num += 1;
    }
  }
  for (const s of plan.seats) {
    if (next.has(s.id)) continue;
    next.set(s.id, num);
    num += 1;
  }
  return {
    ...plan,
    seats: plan.seats.map((s) => ({ ...s, short: next.get(s.id) ?? s.short })),
  };
}

export function paintAllSeats(seats: PlanSeat[], role: ReservedRole): Map<string, AccessPaint> {
  const paint = new Map<string, AccessPaint>();
  const mark = { code: role.code, label: role.label, color: role.color, fill: role.fill };
  for (const s of seats) paint.set(s.id, mark);
  return paint;
}

export type GuestSeatCatalogEntry = {
  id: string;
  tableLabel: string;
  number: number;
  accessCode: string;
  accessLabel: string;
};

/** Catalogue invité : une entrée par place réservée, typée par accès. */
export function buildGuestSeatCatalog(
  roles: ReservedRole[],
  reserved: Record<string, number>,
  plansByCode: Map<string, Plan>,
): GuestSeatCatalogEntry[] {
  const out: GuestSeatCatalogEntry[] = [];
  for (const role of roles) {
    const qty = Math.max(0, Math.round(reserved[role.code] ?? 0));
    if (qty <= 0) continue;
    const plan = plansByCode.get(role.code);
    if (!plan) continue;
    for (const seat of plan.seats) {
      const table =
        plan.tables.find((t) => t.id === seat.group)?.label ??
        (seat.group ? String(seat.group).toUpperCase() : 'Table');
      out.push({
        id: `${role.code}:${seat.id}`,
        tableLabel: table,
        number: Number(seat.short) || out.length + 1,
        accessCode: role.code,
        accessLabel: role.label,
      });
    }
  }
  return out;
}
