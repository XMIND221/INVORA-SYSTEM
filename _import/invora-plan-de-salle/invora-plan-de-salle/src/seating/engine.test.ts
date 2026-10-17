import { describe, expect, it } from 'vitest';
import {
  LAYOUTS, applyVenue, computePlan, defaultConfig, distToHit, normalizeConfig, planStats, validatePlan,
  type LayoutId, type Mode, type Plan, type PlannerConfig, type SetZoneId, type SpacingId, type Viewport
} from './index';

const VP: Viewport = { w: 1200, h: 680 };

function cfgOf(layout: LayoutId, o: { mode?: Mode; count?: number; per?: number; guests?: number; spacing?: SpacingId; zones?: Partial<Record<SetZoneId, number>>; balconies?: number } = {}): PlannerConfig {
  const c = defaultConfig();
  c.layout = layout;
  c.mode = o.mode ?? 'tables';
  if (o.count != null) c.params[layout].count = o.count;
  if (o.per != null) c.params[layout].per = o.per;
  if (o.balconies != null) c.params[layout].balconies = o.balconies;
  if (o.guests != null) c.guests = o.guests;
  if (o.spacing) c.spacing = o.spacing;
  c.zones = { vip: 0, loge: 0, presse: 0, pmr: 0, ...o.zones };
  return normalizeConfig(c);
}
const mk = (layout: LayoutId, o: Parameters<typeof cfgOf>[1] = {}, vp = VP, blocked = {}) => computePlan(cfgOf(layout, o), vp, blocked);
const sides = (p: Plan) => p.seats.reduce<Record<string, number>>((o, q) => { o[q.side] = (o[q.side] || 0) + 1; return o; }, {});
const deg = (r: number) => (r * 180) / Math.PI;

describe('Tests fonctionnels du brief', () => {
  it('Table ronde 8 places → exactement 8 sièges à 45° les uns des autres, hors de la table', () => {
    const p = mk('round', { count: 1, per: 8 }), tb = p.tables[0];
    const ang = p.seats.map((q) => deg(Math.atan2(q.y - tb.cy, q.x - tb.cx))).sort((a, b) => a - b);
    const rad = p.seats.map((q) => Math.hypot(q.x - tb.cx, q.y - tb.cy));
    const r0 = tb.hits[0].kind === 'circle' ? tb.hits[0].r : 0;
    expect(p.seats).toHaveLength(8);
    ang.forEach((a, i) => { const nx = i === 7 ? ang[0] + 360 : ang[i + 1]; expect(nx - a).toBeCloseTo(45, 2); });
    rad.forEach((v) => { expect(v).toBeCloseTo(rad[0], 2); expect(v).toBeGreaterThan(r0 + p.chair.d / 2); });
  });

  it('Table rectangulaire → sièges sur les quatre côtés, jamais en cercle', () => {
    const p = mk('rect', { count: 1, per: 10 }), sd = sides(p);
    expect(sd.top).toBeGreaterThan(0); expect(sd.right).toBeGreaterThan(0);
    expect(sd.bottom).toBeGreaterThan(0); expect(sd.left).toBeGreaterThan(0);
    expect(sd.ring).toBeUndefined();
    expect(p.tables[0].kind).toBe('rr');
  });

  it('Table carrée → sièges sur les quatre côtés, équilibrés', () => {
    expect(sides(mk('square', { count: 1, per: 8 }))).toEqual({ top: 2, right: 2, bottom: 2, left: 2 });
    const odd = Object.values(sides(mk('square', { count: 1, per: 10 })));
    expect(Math.max(...odd) - Math.min(...odd)).toBeLessThanOrEqual(1);
  });

  it('Disposition en U → côté supérieur ouvert, trois tables', () => {
    const p = mk('u', { count: 1, per: 20 }), tb = p.tables[0];
    const topY = Math.min(...tb.hits.map((h) => (h.kind === 'rect' ? h.y : Infinity)));
    expect(tb.hits).toHaveLength(3);
    expect(tb.hits.every((h) => distToHit({ x: tb.cx, y: topY + 1 }, h) > 0)).toBe(true);
    expect(sides(p).top).toBeUndefined();
  });

  it('5 rangées × 12 → exactement 60 sièges alignés, aucune table', () => {
    const p = mk('rows', { count: 5, per: 12 });
    const ys = new Set(p.seats.map((q) => q.y.toFixed(2))), xs = new Set(p.seats.map((q) => q.x.toFixed(2)));
    expect(p.seats).toHaveLength(60);
    expect(p.tables).toHaveLength(0);
    expect(ys.size).toBe(5); expect(xs.size).toBe(12);
  });

  it('3 tables × 8 places → exactement 24 sièges', () => {
    const p = mk('round', { count: 3, per: 8 });
    expect(p.seats).toHaveLength(24); expect(p.tables).toHaveLength(3);
    expect(planStats(p).capacity).toBe(24);
  });

  it('Exemples du brief : 6 rect × 10 = 60, 4 carrées × 4 = 16, 30 sièges sans table', () => {
    expect(mk('rect', { count: 6, per: 10 }).seats).toHaveLength(60);
    expect(mk('square', { count: 4, per: 4 }).seats).toHaveLength(16);
    const none = mk('none', { count: 30 });
    expect(none.seats).toHaveLength(30); expect(none.tables).toHaveLength(0);
  });

  it('Le changement de type transforme le plan (même configuration, autre géométrie)', () => {
    const c = cfgOf('round', { count: 3, per: 8 });
    const a = computePlan(c, VP), b = computePlan({ ...c, layout: 'rect' }, VP);
    expect(a.tables[0].kind).toBe('rr');
    expect(sides(a).ring).toBe(24);
    expect(sides(b).ring).toBeUndefined();
    expect(b.seats).toHaveLength(60);
  });

  it('Les contrôles mettent à jour la capacité : 3 → 5 tables, 8 → 10 places', () => {
    expect(mk('round', { count: 5, per: 8 }).capacity).toBe(40);
    expect(mk('round', { count: 5, per: 10 }).capacity).toBe(50);
  });

  it('Sans table : aucune table, sièges en rangées', () => {
    const p = mk('none', { count: 40 });
    expect(p.tables).toHaveLength(0);
    expect(new Set(p.seats.map((q) => q.y.toFixed(1))).size).toBeGreaterThan(1);
  });

  it('Le redimensionnement conserve la configuration et une géométrie correcte', () => {
    const c = cfgOf('rect', { count: 6, per: 10 });
    [{ w: 360, h: 420 }, { w: 768, h: 520 }, { w: 1920, h: 1000 }].forEach((vp) => {
      const p = computePlan(c, vp);
      expect(p.capacity).toBe(60);
      expect(validatePlan(p).ok).toBe(true);
    });
  });
});

describe('Mode « Par invités » et fonctions v2', () => {
  it('120 invités en tables rondes de 10 → 12 tables, tous placés', () => {
    const p = mk('round', { mode: 'guests', guests: 120, per: 10 });
    expect(p.tables).toHaveLength(12); expect(p.assigned).toBe(120);
  });

  it('Cabaret → côté scène libre (arc de 120°)', () => {
    const p = mk('cabaret', { count: 1, per: 6 }), tb = p.tables[0];
    p.seats.forEach((q) => { const a = deg(Math.atan2(q.y - tb.cy, q.x - tb.cx)); expect(a < -30.5 && a > -149.5).toBe(false); });
  });

  it('Zones : chaque zone a ses propres tables, VIP la plus proche de la scène', () => {
    const p = mk('round', { mode: 'guests', guests: 100, per: 10, zones: { vip: 12, presse: 6, pmr: 4 } });
    expect(p.counts).toMatchObject({ vip: 12, presse: 6, pmr: 4, std: 78 });
    const vipY = Math.max(...p.seats.filter((q) => q.zone === 'vip').map((q) => q.y));
    const stdY = Math.min(...p.seats.filter((q) => q.zone === 'std').map((q) => q.y));
    expect(vipY).toBeLessThan(stdY);
    expect(validatePlan(p).ok).toBe(true);
  });

  it('Mode « Par tables » avec zones : le total reste tables × places', () => {
    const p = mk('round', { count: 6, per: 8, zones: { vip: 5 } });
    expect(p.capacity).toBe(48);
    expect(p.tables.filter((t) => t.zone === 'vip')).toHaveLength(1);
    expect(p.counts.vip).toBe(5);
    expect(validatePlan(p).ok).toBe(true);
  });

  it('Mode « Par tables » : les zones ne peuvent pas dépasser les tables disponibles', () => {
    const c = cfgOf('round', { count: 3, per: 8, zones: { vip: 100, presse: 10 } });
    expect(c.zones.vip).toBe(24); expect(c.zones.presse).toBe(0);
  });

  it('Siège indisponible (par invités) → zone agrandie, invités tous placés', () => {
    const p0 = mk('round', { mode: 'guests', guests: 40, per: 10, zones: { vip: 10 } });
    const b: Record<string, boolean> = {};
    p0.seats.filter((q) => q.zone === 'vip').slice(0, 3).forEach((q) => { b[q.id] = true; });
    const p1 = mk('round', { mode: 'guests', guests: 40, per: 10, zones: { vip: 10 } }, VP, b);
    expect(p1.counts.vip).toBe(10); expect(p1.off).toBe(3); expect(p1.tables).toHaveLength(p0.tables.length + 1);
  });

  it('Siège indisponible (par tables) → capacité inchangée, disponibles réduits', () => {
    const p0 = mk('round', { count: 3, per: 8 });
    const p1 = mk('round', { count: 3, per: 8 }, VP, { [p0.seats[0].id]: true });
    expect(p1.capacity).toBe(24); expect(planStats(p1).available).toBe(23);
  });

  it('Modèle de lieu : Grand Théâtre National de Dakar · 1 800 invités placés', () => {
    const p = computePlan(applyVenue(defaultConfig(), 'gtn'), VP);
    expect(p.mode).toBe('guests');
    expect(p.assigned).toBe(1800); expect(p.counts.loge).toBe(64);
    expect(validatePlan(p).ok).toBe(true);
  });

  it('Théâtre à l\'italienne et amphithéâtre restent pilotés par les invités', () => {
    const p = mk('amphi', { mode: 'tables', guests: 200 });
    expect(p.mode).toBe('guests'); expect(p.assigned).toBe(200);
  });
});

describe('Batterie géométrique (toutes dispositions, modes, zones, espacements, écrans)', () => {
  const viewports: Viewport[] = [{ w: 360, h: 420 }, { w: 768, h: 520 }, { w: 1440, h: 760 }, { w: 1920, h: 1000 }];
  const zoneSets: Partial<Record<SetZoneId, number>>[] = [{}, { vip: 12, loge: 8, presse: 6, pmr: 4 }];
  const runs: { name: string; plan: Plan }[] = [];
  LAYOUTS.forEach((L) => {
    viewports.forEach((vp) => {
      zoneSets.forEach((zones) => {
        [7, 180, 640].forEach((g) => runs.push({ name: `${L.id} invités=${g} ${vp.w}px`, plan: mk(L.id, { mode: 'guests', guests: g, zones }, vp) }));
        if (L.count) {
          const big = Math.min(L.count.max, 30);
          [1, L.count.def, big].forEach((n) => (['auto', 'compact', 'wide'] as SpacingId[]).forEach((sp) =>
            runs.push({ name: `${L.id} tables=${n} ${sp} ${vp.w}px`, plan: mk(L.id, { count: n, spacing: sp, zones }, vp) })));
        }
      });
    });
  });

  it(`${runs.length} plans : capacité, zones, aucun chevauchement, tout dans la salle`, () => {
    const failures = runs.flatMap(({ name, plan }) => validatePlan(plan).checks.filter((c) => !c.pass).map((c) => `${name} → ${c.label} (${c.n})`));
    expect(failures).toEqual([]);
  });
});
