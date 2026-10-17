// @ts-nocheck
/* INVORA · Plan de salle — état de configuration : valeurs par défaut, normalisation,
 * modèles de lieux et répartition des invités par zone. Fonctions pures.
 */
import { GUESTS, LAYOUTS, LAYOUT_BY, PLACE_ORDER, SET_ZONES, SPACING_IDS, VENUE_BY, ZONE_BY } from './catalog';
import type { LayoutId, LayoutParams, Mode, PlannerConfig, SetZoneId, ZoneDemand, ZoneId } from './types';

export function clamp(v: number, a: number, b: number): number { return Math.min(b, Math.max(a, v)); }
export function clampInt(v: unknown, a: number, b: number): number {
  const n = Math.round(Number(v));
  return clamp(Number.isFinite(n) ? n : a, a, b);
}

export function zoneActive(z: ZoneId, layout: LayoutId): boolean {
  const d = ZONE_BY[z];
  return !d.layouts || d.layouts.includes(layout);
}

function defaultParams(): Record<LayoutId, LayoutParams> {
  const out = {} as Record<LayoutId, LayoutParams>;
  LAYOUTS.forEach((l) => {
    out[l.id] = { per: l.per ? l.per.def : 1, count: l.count ? l.count.def : 1, balconies: l.balconies ? l.balconies.def : 0 };
  });
  return out;
}

/** Configuration initiale : fidèle au brief (3 tables rondes × 8 places, aucune zone réservée). */
export function defaultConfig(): PlannerConfig {
  return {
    venue: 'free', layout: 'round', mode: 'tables', spacing: 'auto', guests: GUESTS.def,
    zones: { vip: 0, loge: 0, presse: 0, pmr: 0 }, params: defaultParams()
  };
}

/** Mode réellement appliqué : les gradins (amphithéâtre, italienne) sont toujours pilotés par les invités. */
export function effectiveMode(cfg: PlannerConfig): Mode {
  return cfg.mode === 'tables' && LAYOUT_BY[cfg.layout].count ? 'tables' : 'guests';
}

/** Groupes de taille fixe (tables ou rangées) en mode « Par tables » ; faux pour « Sans table ». */
function fixedGroups(cfg: PlannerConfig): boolean {
  return effectiveMode(cfg) === 'tables' && cfg.layout !== 'none';
}

/** Nombre d'invités total réellement visé. */
export function targetGuests(cfg: PlannerConfig): number {
  if (effectiveMode(cfg) === 'guests') return cfg.guests;
  const p = cfg.params[cfg.layout];
  return cfg.layout === 'none' ? p.count : p.count * p.per;
}

export function normalizeConfig(cfg?: Partial<PlannerConfig> | null): PlannerConfig {
  const src = cfg || {};
  const d = defaultConfig();
  const out: PlannerConfig = {
    venue: src.venue && VENUE_BY[src.venue] ? src.venue : 'free',
    layout: src.layout && LAYOUT_BY[src.layout] ? src.layout : d.layout,
    mode: src.mode === 'guests' || src.mode === 'tables' ? src.mode : d.mode,
    spacing: src.spacing && SPACING_IDS.includes(src.spacing) ? src.spacing : d.spacing,
    guests: clampInt(src.guests ?? d.guests, GUESTS.min, GUESTS.max),
    zones: { vip: 0, loge: 0, presse: 0, pmr: 0 },
    params: d.params
  };
  LAYOUTS.forEach((l) => {
    const p: Partial<LayoutParams> = (src.params && src.params[l.id]) || {};
    const dp = d.params[l.id];
    out.params[l.id] = {
      per: l.per ? clampInt(p.per ?? dp.per, l.per.min, l.per.max) : 1,
      count: l.count ? clampInt(p.count ?? dp.count, l.count.min, l.count.max) : 1,
      balconies: l.balconies ? clampInt(p.balconies ?? dp.balconies, l.balconies.min, l.balconies.max) : 0
    };
  });

  // Les zones réservées ne peuvent pas dépasser ce que la configuration peut accueillir.
  const p = out.params[out.layout];
  if (fixedGroups(out)) {
    let groupsLeft = p.count;
    SET_ZONES.forEach((z) => {
      const active = zoneActive(z, out.layout);
      const v = clampInt(src.zones?.[z] ?? 0, 0, active ? groupsLeft * p.per : p.count * p.per);
      out.zones[z] = v;
      if (active) groupsLeft -= Math.ceil(v / p.per);
    });
  } else {
    let left = targetGuests(out);
    SET_ZONES.forEach((z) => {
      const v = clampInt(src.zones?.[z] ?? 0, 0, left);
      out.zones[z] = v;
      if (zoneActive(z, out.layout)) left -= v;
    });
  }
  return out;
}

/** Applique un modèle de lieu (disposition, invités, zones). Les lieux sont pilotés par les invités. */
export function applyVenue(cfg: PlannerConfig | null, venueId: string): PlannerConfig {
  const v = VENUE_BY[venueId];
  const c: PlannerConfig = JSON.parse(JSON.stringify(cfg || defaultConfig()));
  c.venue = v ? v.id : 'free';
  if (v && v.set) {
    c.layout = v.set.layout;
    c.guests = v.set.guests;
    c.mode = 'guests';
    c.zones = { ...v.set.zones };
    Object.entries(v.set.params || {}).forEach(([k, val]) => {
      const id = k as LayoutId;
      c.params[id] = { ...c.params[id], ...val };
    });
  }
  return normalizeConfig(c);
}

/** Invités par zone avant prise en compte des sièges indisponibles ; « Standard » reçoit le reste. */
export function allocation(cfg: PlannerConfig): Record<ZoneId, number> {
  const a = { vip: 0, loge: 0, presse: 0, pmr: 0, std: 0 } as Record<ZoneId, number>;
  let used = 0;
  SET_ZONES.forEach((z) => { a[z] = zoneActive(z, cfg.layout) ? cfg.zones[z] : 0; used += a[z]; });
  if (fixedGroups(cfg)) {
    const p = cfg.params[cfg.layout];
    const groups = SET_ZONES.reduce((s, z) => s + Math.ceil(a[z] / p.per), 0);
    a.std = Math.max(0, p.count - groups) * p.per;
  } else {
    a.std = Math.max(0, targetGuests(cfg) - used);
  }
  return a;
}

/** Plus grande valeur possible pour une zone, compte tenu des autres zones. */
export function zoneMax(cfg: PlannerConfig, z: SetZoneId): number {
  const v = cfg.zones[z];
  if (!zoneActive(z, cfg.layout)) return v;
  if (fixedGroups(cfg)) {
    const p = cfg.params[cfg.layout];
    const groups = SET_ZONES.reduce((s, k) => s + (zoneActive(k, cfg.layout) ? Math.ceil(cfg.zones[k] / p.per) : 0), 0);
    return v + Math.max(0, p.count - groups) * p.per + (Math.ceil(v / p.per) * p.per - v);
  }
  const used = SET_ZONES.reduce((s, k) => s + (zoneActive(k, cfg.layout) ? cfg.zones[k] : 0), 0);
  return v + Math.max(0, targetGuests(cfg) - used);
}

/**
 * Demandes par zone dans l'ordre de placement.
 * Mode « Par invités » : les sièges indisponibles (extra) agrandissent la zone.
 * Mode « Par tables » : chaque zone occupe des groupes entiers, le total reste tables × places.
 */
export function zoneDemands(cfg: PlannerConfig, alloc: Record<ZoneId, number>, extra: Partial<Record<ZoneId, number>>): ZoneDemand[] {
  const L = LAYOUT_BY[cfg.layout];
  const per = L.per ? cfg.params[L.id].per : 0;
  const fixed = fixedGroups(cfg);
  return PLACE_ORDER.map((id): ZoneDemand => {
    const n = alloc[id];
    if (n <= 0) return { id, n: 0, t: 0, need: 0 };
    if (fixed) { const t = Math.ceil(n / per); return { id, n, t, need: t * per }; }
    const need = n + (extra[id] || 0);
    return { id, n, t: per ? Math.ceil(need / per) : 0, need };
  }).filter((z) => z.need > 0);
}
