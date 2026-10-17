// @ts-nocheck
/* INVORA · Plan de salle — ajustement à la salle (échelle, zoom), attribution des places et sortie en pixels. */
import { DIM, LAYOUT_BY, SCALE, VENUE_BY, ZONE_BY } from './catalog';
import { allocation, clamp, effectiveMode, normalizeConfig, targetGuests, zoneDemands } from './config';
import { buildArc, buildGrid, buildRows } from './scene';
import type {
  Blocked, LayoutDef, Plan, PlanBand, PlannerConfig, Scene, SceneMeta, Viewport, ZoneDemand, ZoneId
} from './types';

/* ── Tracés SVG ── */

function fmt(n: number): number { return Math.round(n * 100) / 100; }
export function rrPath(x: number, y: number, w: number, h: number, r: number): string {
  r = Math.max(0, Math.min(r, w / 2, h / 2));
  return `M${fmt(x + r)} ${fmt(y)}H${fmt(x + w - r)}A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x + w)} ${fmt(y + r)}` +
    `V${fmt(y + h - r)}A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x + w - r)} ${fmt(y + h)}H${fmt(x + r)}` +
    `A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x)} ${fmt(y + h - r)}V${fmt(y + r)}A${fmt(r)} ${fmt(r)} 0 0 1 ${fmt(x + r)} ${fmt(y)}Z`;
}
export function uPath(W: number, H: number, d: number): string {
  const x = -W / 2, y = -H / 2;
  return `M${fmt(x)} ${fmt(y)}V${fmt(-y)}H${fmt(-x)}V${fmt(y)}H${fmt(-x - d)}V${fmt(-y - d)}H${fmt(x + d)}V${fmt(y)}Z`;
}
function arcBandPath(cx: number, cy: number, r1: number, r2: number, th: number): string {
  const P = (r: number, a: number) => `${fmt(cx + r * Math.sin(a))} ${fmt(cy + r * Math.cos(a))}`;
  return `M${P(r2, -th)}A${fmt(r2)} ${fmt(r2)} 0 0 0 ${P(r2, th)}L${P(r1, th)}A${fmt(r1)} ${fmt(r1)} 0 0 1 ${P(r1, -th)}Z`;
}

/* ── Scène & résumé ── */

function buildScene(cfg: PlannerConfig, demands: ZoneDemand[], logeNeed: number, aspect: number): Scene {
  const L = LAYOUT_BY[cfg.layout], p = cfg.params[L.id];
  if (L.kind === 'grid') return buildGrid(L, p.per, demands, aspect, cfg.spacing);
  if (L.kind === 'rows') return buildRows(L, p.per, demands, aspect, cfg.spacing);
  return buildArc(L, p.balconies, demands, logeNeed);
}

function plural(n: number, w: [string, string]): string { return `${n} ${n > 1 ? w[1] : w[0]}`; }
export function summarize(L: LayoutDef, m: SceneMeta, capacity: number): string {
  if (L.kind === 'grid') return `${plural(m.tables, L.noun!)} × ${m.per}${L.id === 'cocktail' ? ' invités' : ' places'}`;
  if (L.id === 'none') return plural(capacity, ['siège', 'sièges']) + ' sans table';
  if (L.id === 'classe') return `${plural(m.rows, ['rangée', 'rangées'])} · ${plural(m.tables, ['table', 'tables'])}`;
  if (L.kind === 'rows') return `${plural(m.rows, ['rangée', 'rangées'])} × ${m.per} sièges`;
  if (L.id === 'amphi') return `${m.rows} rangs en arc`;
  let s = `Parterre ${m.parterreRows} rangs`;
  if (m.balconyRows) s += ` · ${m.levels - 1} balcon${m.levels > 2 ? 's' : ''} ${m.balconyRows} rangs`;
  if (m.loges) s += ` · ${m.loges} loges`;
  return s;
}

/**
 * Calcule le plan complet pour une zone d'affichage `viewport` (px).
 * Une seule source de vérité : la capacité est le nombre de sièges réellement produits.
 */
export function computePlan(cfgIn: Partial<PlannerConfig> | null, viewport: Viewport, blocked: Blocked = {}, zoom = 1): Plan {
  const cfg = normalizeConfig(cfgIn), L = LAYOUT_BY[cfg.layout], mode = effectiveMode(cfg), alloc = allocation(cfg);
  let W = Math.max(220, Math.floor(viewport.w || 0)), H = Math.max(180, Math.floor(viewport.h || 0));
  const pad = clamp(Math.min(W, H) * 0.04, 12, 28);
  const frontH = L.front ? clamp(H * 0.04, 16, 22) : 0, frontGap = L.front ? clamp(H * 0.025, 8, 16) : 0, top = pad + frontH + frontGap;
  let area = { x: pad, y: top, w: W - 2 * pad, h: H - top - pad };
  const aspect = area.w / area.h, fitW = area.w, fitH = area.h;

  // Mode « Par invités » : chaque siège indisponible agrandit sa zone jusqu'à placer tous ses invités.
  // Mode « Par tables » : la capacité reste tables × places ; les invités sans siège sont signalés.
  const extra: Partial<Record<ZoneId, number>> = {};
  let scn = buildScene(cfg, zoneDemands(cfg, alloc, extra), alloc.loge, aspect);
  if (mode === 'guests') {
    for (let it = 0; it < 6; it++) {
      const bz: Partial<Record<ZoneId, number>> = {};
      scn.seats.forEach((q) => { if (blocked[q.id]) bz[q.zone] = (bz[q.zone] || 0) + 1; });
      let more = false;
      (Object.keys(bz) as ZoneId[]).forEach((z) => { if (bz[z]! > (extra[z] || 0)) { extra[z] = bz[z]; more = true; } });
      if (!more) break;
      scn = buildScene(cfg, zoneDemands(cfg, alloc, extra), alloc.loge + (extra.loge || 0), aspect);
    }
  }

  const target = { ...alloc };
  let unplaced = 0;
  if (mode === 'tables') {
    const open: Partial<Record<ZoneId, number>> = {};
    scn.seats.forEach((q) => { if (!blocked[q.id]) open[q.zone] = (open[q.zone] || 0) + 1; });
    (Object.keys(target) as ZoneId[]).forEach((z) => {
      const avail = open[z] || 0;
      if (z !== 'std' && target[z] > avail) unplaced += target[z] - avail;
      target[z] = Math.min(target[z], avail);
    });
  }
  const counts: Partial<Record<ZoneId, number>> = {};
  scn.seats.forEach((q) => {
    if (blocked[q.id]) q.state = 'off';
    else if ((counts[q.zone] || 0) < target[q.zone]) { q.state = 'assigned'; counts[q.zone] = (counts[q.zone] || 0) + 1; }
    else q.state = 'free';
  });

  // Emprise réelle (m)
  let bx1 = Infinity, by1 = Infinity, bx2 = -Infinity, by2 = -Infinity;
  const ext = (x1: number, y1: number, x2: number, y2: number) => { bx1 = Math.min(bx1, x1); by1 = Math.min(by1, y1); bx2 = Math.max(bx2, x2); by2 = Math.max(by2, y2); };
  scn.seats.forEach((q) => { const hr = Math.hypot(q.w, q.d) / 2; ext(q.x - hr, q.y - hr, q.x + hr, q.y + hr); });
  scn.tables.forEach((t) => ext(t.box.x, t.box.y, t.box.x + t.box.w, t.box.y + t.box.h));
  scn.enclosures.forEach((e) => ext(e.cx - 1.1, e.cy - 1.1, e.cx + 1.1, e.cy + 1.1));
  scn.rowLabels.forEach((l) => ext(l.x - 0.35, l.y - 0.3, l.x + 0.35, l.y + 0.3));
  scn.labels.forEach((l) => ext(l.x - 0.5, l.y - 0.35, l.x + 0.5, l.y + 0.35));
  scn.bands.forEach((b) => {
    if (b.kind === 'rect') ext(b.x, b.y, b.x + b.w, b.y + b.h);
    else for (let i = 0; i <= 12; i++) {
      const a = -b.theta + (i * 2 * b.theta) / 12;
      [b.r1, b.r2].forEach((r) => { const x = r * Math.sin(a), y = r * Math.cos(a); ext(x, y, x, y); });
    }
    ext(b.labelX - 0.5, b.labelY - 0.35, b.labelX + 0.5, b.labelY + 0.35);
  });
  if (!scn.seats.length) { bx1 = by1 = -0.5; bx2 = by2 = 0.5; }
  const bw = Math.max(0.5, bx2 - bx1), bh = Math.max(0.5, by2 - by1);

  // Échelle : on remplit la salle sans dépasser la taille lisible ; si c'est trop dense, le plan s'agrandit et défile.
  // zoom = 1 : jamais sous le plancher lisible ; zoom < 1 : vue d'ensemble demandée par l'utilisateur.
  const fit = Math.min(fitW / bw, fitH / bh);
  const base = Math.max(Math.min(fit, SCALE.max), SCALE.read);
  const s = clamp(base * zoom, SCALE.floor, SCALE.top);
  const fitZoom = Math.min(1, Math.min(fit, SCALE.max) / base);
  const extended = bw * s > area.w + 0.5 || bh * s > area.h + 0.5;
  if (extended) {
    W = Math.max(W, Math.ceil(bw * s + 2 * pad)); H = Math.max(H, Math.ceil(top + bh * s + pad));
    area = { x: pad, y: top, w: W - 2 * pad, h: H - top - pad };
  }
  const ox = area.x + (area.w - bw * s) / 2 - bx1 * s, oy = area.y + (area.h - bh * s) / 2 - by1 * s;
  const X = (v: number) => ox + v * s, Y = (v: number) => oy + v * s;

  const seats = scn.seats.map((q) => ({
    id: q.id, x: X(q.x), y: Y(q.y), rot: q.rot, side: q.side, kind: q.kind, w: q.w * s, d: q.d * s,
    zone: q.zone, group: q.group, state: q.state!, name: q.name, short: q.short
  }));
  const tables = scn.tables.map((t) => {
    const sh = t.shape;
    const d = sh.kind === 'u' ? uPath(sh.W * s, sh.H * s, sh.d * s) : rrPath(sh.x * s, sh.y * s, sh.w * s, sh.h * s, sh.r * s);
    return {
      id: t.id, index: t.index, cx: X(t.cx), cy: Y(t.cy), d, kind: sh.kind, label: t.label, count: t.count, size: t.size * s,
      labelX: t.labelX * s, labelY: t.labelY * s, zone: t.zone,
      box: { x: X(t.box.x), y: Y(t.box.y), w: t.box.w * s, h: t.box.h * s },
      hits: t.hits.map((h) => h.kind === 'circle'
        ? { kind: 'circle' as const, cx: X(h.cx), cy: Y(h.cy), r: h.r * s }
        : { kind: 'rect' as const, x: X(h.x), y: Y(h.y), w: h.w * s, h: h.h * s })
    };
  });
  const seenZone: Partial<Record<ZoneId, boolean>> = {};
  const bands: PlanBand[] = scn.bands.map((b) => {
    const first = !seenZone[b.zone]; seenZone[b.zone] = true;
    const text = ZONE_BY[b.zone].label + (first ? ` · ${counts[b.zone] || 0}` : '');
    if (b.kind === 'rect') return {
      kind: 'rect', zone: b.zone, x: X(b.x), y: Y(b.y), w: b.w * s, h: b.h * s, d: rrPath(X(b.x), Y(b.y), b.w * s, b.h * s, 10),
      labelX: X(b.labelX) + 8, labelY: Y(b.labelY), text, anchor: 'start'
    };
    return {
      kind: 'arc', zone: b.zone, cx: X(0), cy: Y(0), r1: b.r1 * s, r2: b.r2 * s, theta: b.theta,
      d: arcBandPath(X(0), Y(0), b.r1 * s, b.r2 * s, b.theta), labelX: X(b.labelX), labelY: Y(b.labelY), text, anchor: 'middle'
    };
  });
  const enclosures = scn.enclosures.map((e) => ({
    id: e.id, cx: X(e.cx), cy: Y(e.cy), rot: e.rot, d: rrPath((-e.w * s) / 2, (-e.h * s) / 2, e.w * s, e.h * s, 0.14 * s),
    label: e.label, zone: e.zone, size: Math.min(e.w, e.h) * s
  }));
  let labels = scn.labels.map((l) => ({ kind: l.kind, text: l.text, x: X(l.x), y: Y(l.y) }));
  // Un libellé de niveau qui tomberait sur le libellé de la première bande de ce niveau est fusionné.
  bands.forEach((b, i) => {
    const src = scn.bands[i];
    if (src.kind !== 'arc' || !src.level) return;
    labels = labels.filter((l) => {
      if (l.text === src.level && Math.abs(l.y - b.labelY) < 0.9 * s) { b.text = `${src.level} — ${b.text}`; return false; }
      return true;
    });
  });
  const rowLabels = scn.rowLabels.map((l) => ({ x: X(l.x), y: Y(l.y), text: l.text }));
  const front = L.front && seats.length
    ? (() => { const fw = clamp(bw * s * 0.5, 120, area.w * 0.8); return { x: ox + (bx1 + bw / 2) * s - fw / 2, y: pad, w: fw, h: frontH, label: L.front! }; })()
    : null;

  let off = 0, free = 0, assigned = 0;
  seats.forEach((q) => { if (q.state === 'off') off++; else if (q.state === 'free') free++; else assigned++; });
  const p = cfg.params[L.id];
  const venue = VENUE_BY[cfg.venue];
  const guests = targetGuests(cfg);
  return {
    config: cfg, layout: L, mode, alloc: target, counts, canvas: { w: W, h: H }, area, scale: s,
    chair: { w: DIM.chairW * s, d: DIM.chairD * s },
    seats, tables, bands, enclosures, labels, rowLabels, front,
    extended, fitZoom, footprint: { w: bw, h: bh }, meta: scn.meta, summary: summarize(L, scn.meta, seats.length),
    capacity: seats.length,
    expected: mode === 'tables' ? (L.id === 'none' ? p.count : p.count * p.per) : null,
    assigned, free, off, guests, unplaced, venue,
    overCapacity: !!(venue.cap && guests > venue.cap)
  };
}
