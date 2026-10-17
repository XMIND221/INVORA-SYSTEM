// @ts-nocheck
/* INVORA · Plan de salle — répartition des groupes dans la salle (scènes en mètres).
 *  a. Grille de tables : meilleure grille colonnes × lignes selon le rapport largeur/hauteur, une bande par zone.
 *  b. Rangées (rangées, salle de classe, sans table) : allées tous les 14 sièges.
 *  c. Gradins en arc (amphithéâtre) et théâtre à l'italienne (parterre, loges, balcons).
 */
import { DIM, GROUP_GAP, ROW_PITCH, SEAT_OFF } from './catalog';
import { clamp } from './config';
import { GROUP_BUILDERS, facing, rowName } from './geometry';
import type { Hit, LayoutDef, Scene, SceneBand, SpacingId, ZoneDemand, ZoneId } from './types';

export function emptyScene(): Scene {
  return {
    seats: [], tables: [], bands: [], enclosures: [], labels: [], rowLabels: [],
    meta: { tables: 0, per: 0, cols: 0, rows: 0, loges: 0, parterreRows: 0, balconyRows: 0, levels: 1 }
  };
}

function offsetHit(h: Hit, cx: number, cy: number): Hit {
  return h.kind === 'circle'
    ? { kind: 'circle', cx: cx + h.cx, cy: cy + h.cy, r: h.r }
    : { kind: 'rect', x: cx + h.x, y: cy + h.y, w: h.w, h: h.h };
}

/* ── a. Grille de tables ── */

/** Meilleure grille pour des groupes w × h répartis par bandes de zones dans un rapport `aspect`. */
export function bestColumns(ts: number[], w: number, h: number, gap: number, aspect: number, zoneLabel: number, zoneGap: number) {
  const Z = ts.length;
  const dims = (c: number, gx: number, gy: number) => {
    let rows = 0, H = 0;
    ts.forEach((t) => { const r = Math.ceil(t / c); rows += r; H += zoneLabel + r * h + (r - 1) * gy; });
    return { W: c * w + (c - 1) * gx, H: H + (Z - 1) * zoneGap, inner: rows - Z };
  };
  let best = { c: 1, sc: -1 };
  const maxT = Math.max(...ts);
  for (let c = 1; c <= maxT; c++) {
    const dm = dims(c, gap, gap), sc = Math.min(aspect / dm.W, 1 / dm.H);
    if (sc > best.sc + 1e-9) best = { c, sc };
  }
  return { c: best.c, dims };
}

export function buildGrid(L: LayoutDef, per: number, demands: ZoneDemand[], aspect: number, spacing: SpacingId): Scene {
  const g = GROUP_BUILDERS[L.id]!(per);
  const gap = L.id === 'cocktail' ? GROUP_GAP[spacing] + 0.4 : GROUP_GAP[spacing];
  const zs = demands.filter((z) => z.t > 0);
  const Z = zs.length, LH = Z > 1 ? DIM.zoneLabel : 0, ZG = Z > 1 ? DIM.zoneGap : 0;
  const { c, dims } = bestColumns(zs.map((z) => z.t), g.w, g.h, gap, aspect, LH, ZG);
  const d0 = dims(c, gap, gap);
  let gx = gap, gy = gap;
  if (spacing === 'auto') {
    // Espacement automatique : on étire les allées (pas les tables) pour occuper la salle.
    if (d0.W < aspect * d0.H && c > 1) gx = clamp((aspect * d0.H - c * g.w) / (c - 1), gap, 3.5);
    else if (d0.W > aspect * d0.H && d0.inner > 0) gy = clamp((d0.W / aspect - (d0.H - d0.inner * gap)) / d0.inner, gap, 3);
  }
  const W = c * g.w + (c - 1) * gx, scn = emptyScene();
  const pre = L.id === 'u' ? 'U' : L.id === 'cocktail' ? 'M' : 'T';
  let y = 0, ti = 0;
  zs.forEach((z) => {
    const top = y, r = Math.ceil(z.t / c);
    let zt = 0;
    y += LH;
    for (let ri = 0; ri < r; ri++) {
      const k = Math.min(c, z.t - ri * c);
      for (let ci = 0; ci < k; ci++) {
        const cx = -W / 2 + g.w / 2 + (ci + (c - k) / 2) * (g.w + gx), cy = y + g.h / 2, tid = `${L.id}:${z.id}:${zt}`;
        if (g.shape) scn.tables.push({
          id: tid, index: ti, shape: g.shape, cx, cy, hits: g.hits.map((h) => offsetHit(h, cx, cy)),
          label: pre + (ti + 1), count: g.seats.length, size: g.tableSize, labelX: g.label.x, labelY: g.label.y, zone: z.id,
          box: { x: cx - g.w / 2, y: cy - g.h / 2, w: g.w, h: g.h }
        });
        const nm = L.id === 'u' ? `U${ti + 1}` : L.id === 'cocktail' ? `Mange-debout ${ti + 1}` : `Table ${ti + 1}`;
        g.seats.forEach((st, j) => {
          scn.seats.push({
            x: cx + st.x, y: cy + st.y, rot: st.rot, side: st.side, kind: st.kind || 'chair', w: st.w || DIM.chairW, d: st.d || DIM.chairD,
            zone: z.id, group: tid, id: `${tid}:${j}`, name: nm + (L.id === 'cocktail' ? ' · Invité ' : ' · Place ') + (j + 1), short: j + 1
          });
        });
        ti++; zt++;
      }
      y += g.h + (ri < r - 1 ? gy : 0);
    }
    if (Z > 1) scn.bands.push({ kind: 'rect', zone: z.id, x: -W / 2 - 0.3, y: top - 0.1, w: W + 0.6, h: y - top + 0.4, labelX: -W / 2 - 0.05, labelY: top + LH / 2 - 0.05 });
    y += ZG;
  });
  scn.meta = { ...scn.meta, tables: ti, per, cols: c, rows: Math.ceil(ti / c) };
  return scn;
}

/* ── b. Rangées ── */

export function rowSlots(S: number, px: number) {
  const nb = Math.ceil(S / DIM.blockMax), base = Math.floor(S / nb), rem = S % nb;
  const xs: number[] = [], blocks: { from: number; n: number }[] = [];
  let x = 0;
  for (let b = 0; b < nb; b++) {
    const n = base + (b < rem ? 1 : 0);
    blocks.push({ from: xs.length, n });
    for (let i = 0; i < n; i++) xs.push(x + (i + 0.5) * px);
    x += n * px + (b < nb - 1 ? DIM.aisle : 0);
  }
  return { xs: xs.map((v) => v - x / 2), W: x, blocks };
}

export function buildRows(L: LayoutDef, perRow: number, demands: ZoneDemand[], aspect: number, spacing: SpacingId): Scene {
  const classe = L.id === 'classe';
  let px: number = classe ? DIM.classSeat : DIM.rowSeat, py: number = classe ? DIM.classRow : DIM.rowPitch;
  const zs = demands, Z = zs.length, LH = Z > 1 ? DIM.zoneLabel : 0, ZG = Z > 1 ? DIM.zoneGap : 0;
  const size = (S: number, px: number, py: number) => {
    const rows = zs.reduce((s, z) => s + Math.ceil(z.need / S), 0);
    return { W: rowSlots(S, px).W + 2 * DIM.rowLabel, H: rows * py + Z * LH + (Z - 1) * ZG };
  };
  let S = perRow;
  if (L.id === 'none') {
    // Sans table : nombre de sièges par rangée choisi pour exploiter au mieux la salle.
    let best = { S: 1, sc: -1 };
    const maxS = Math.min(80, Math.max(...zs.map((z) => z.need)));
    for (let t = 1; t <= maxS; t++) {
      const dm = size(t, px, py), sc = Math.min(aspect / dm.W, 1 / dm.H);
      if (sc > best.sc + 1e-9) best = { S: t, sc };
    }
    S = best.S;
  }
  if (spacing === 'auto') {
    const d0 = size(S, px, py);
    px *= clamp((aspect * d0.H) / d0.W, 1, 1.3);
    py *= clamp(d0.W / (aspect * d0.H), 1, 1.25);
  } else {
    px *= ROW_PITCH[spacing]; py *= ROW_PITCH[spacing];
  }
  const slots = rowSlots(S, px), scn = emptyScene();
  let y = 0, rowIdx = 0, segs = 0;
  zs.forEach((z) => {
    const top = y, rows = Math.ceil(z.need / S);
    let left = z.need;
    y += LH;
    for (let ri = 0; ri < rows; ri++) {
      const k = Math.min(S, left), start = Math.floor((S - k) / 2), cy = y + py / 2;
      const seatY = classe ? cy + 0.24 : cy, tableY = seatY - SEAT_OFF - DIM.classDepth / 2;
      left -= k;
      for (let s = start; s < start + k; s++) {
        scn.seats.push({
          x: slots.xs[s], y: seatY, rot: 0, side: 'row', kind: 'chair', w: DIM.chairW, d: DIM.chairD, zone: z.id,
          group: classe ? null : `row${rowIdx}`, id: `${L.id}:${z.id}:${ri}:${s}`, name: `Rang ${rowName(rowIdx)} · Siège ${s + 1}`, short: s + 1
        });
      }
      scn.rowLabels.push({ x: -slots.W / 2 - DIM.rowLabel / 2, y: seatY, text: rowName(rowIdx) });
      if (classe) slots.blocks.forEach((b) => {
        const a = Math.max(start, b.from), e = Math.min(start + k, b.from + b.n) - 1;
        if (e < a) return;
        const x1 = slots.xs[a] - px / 2 + 0.05, x2 = slots.xs[e] + px / 2 - 0.05, Lt = x2 - x1, cx = (x1 + x2) / 2;
        scn.tables.push({
          id: `classe:${z.id}:${ri}:${b.from}`, index: segs, shape: { kind: 'rr', x: -Lt / 2, y: -DIM.classDepth / 2, w: Lt, h: DIM.classDepth, r: 0.05 },
          cx, cy: tableY, hits: [{ kind: 'rect', x: x1, y: tableY - DIM.classDepth / 2, w: Lt, h: DIM.classDepth }],
          label: '', count: e - a + 1, size: 0, labelX: 0, labelY: 0, zone: z.id,
          box: { x: x1 - 0.02, y: tableY - DIM.classDepth / 2 - 0.02, w: Lt + 0.04, h: seatY + DIM.chairD / 2 - (tableY - DIM.classDepth / 2) + 0.04 }
        });
        segs++;
      });
      y += py; rowIdx++;
    }
    if (Z > 1) scn.bands.push({
      kind: 'rect', zone: z.id, x: -slots.W / 2 - DIM.rowLabel - 0.2, y: top - 0.1, w: slots.W + 2 * DIM.rowLabel + 0.4, h: y - top + 0.2,
      labelX: -slots.W / 2 - DIM.rowLabel, labelY: top + LH / 2 - 0.05
    });
    y += ZG;
  });
  scn.meta = { ...scn.meta, rows: rowIdx, per: S, tables: segs, cols: S };
  return scn;
}

/* ── c. Gradins en arc ── */

function arcSlots(r: number, theta: number, pitch: number): number[] {
  const total = 2 * theta * r, m = total > 15 ? 3 : 1, aisleA = DIM.aisle / r, span = (2 * theta - (m - 1) * aisleA) / m, out: number[] = [];
  for (let s = 0; s < m; s++) {
    const a0 = -theta + s * (span + aisleA), n = Math.floor((span * r) / pitch), pad = (span - (n * pitch) / r) / 2;
    for (let i = 0; i < n; i++) out.push(a0 + pad + ((i + 0.5) * pitch) / r);
  }
  return out;
}

export function buildArc(L: LayoutDef, balconies: number, demands: ZoneDemand[], logeNeed: number): Scene {
  const italian = L.id === 'italian';
  const nb = italian ? balconies : 0;
  const levels: { name: string | null; theta: number; maxRows: number }[] = italian
    ? [{ name: 'Parterre', theta: 0.87, maxRows: nb ? 24 : Infinity }]
    : [{ name: null, theta: 1.05, maxRows: Infinity }];
  for (let b = 1; b <= nb; b++) levels.push({ name: b === 1 ? '1er balcon' : `${b}e balcon`, theta: 1.08, maxRows: b === nb ? Infinity : 7 });

  const scn = emptyScene(), py = DIM.arcRow, pitch = DIM.arcSeat, r0 = italian ? 3.4 : 3.0;
  const multi = demands.length > 1 || logeNeed > 0;
  let r = r0, li = 0, lvRows = 0, rowIdx = 0, logesEnd = 0, logesDone = !italian, parterreRows = 0, balconyRows = 0;
  const cur: { band: Extract<SceneBand, { kind: 'arc' }> | null } = { band: null };

  const openBand = (zone: ZoneId) => { cur.band = { kind: 'arc', zone, r1: r - py / 2 - 0.12, r2: 0, rLast: r, theta: levels[li].theta + 0.05, level: levels[li].name, labelX: 0, labelY: 0 }; };
  const closeBand = () => {
    const band = cur.band;
    if (!band) return;
    band.r2 = band.rLast + py / 2 + 0.12; band.labelX = 0; band.labelY = band.r1 - 0.42;
    if (multi) scn.bands.push(band);
    cur.band = null;
  };
  const levelLabel = () => { const n = levels[li].name; if (n) scn.labels.push({ kind: 'level', text: n, x: 0, y: r - py / 2 - 0.45 }); };
  const placeLoges = () => {
    logesDone = true;
    if (!logeNeed) return;
    const per = 4, boxes = Math.ceil(logeNeed / per), perSide = Math.ceil(boxes / 2), th = levels[0].theta;
    const local = [[-0.33, -0.36], [0.33, -0.36], [-0.33, 0.4], [0.33, 0.4]];
    let left = logeNeed, bi = 0;
    for (let k = 0; k < perSide; k++) for (let sd = -1; sd <= 1; sd += 2) {
      if (bi >= boxes) break;
      const rr = r0 + 0.9 + k * 1.95, a = sd * (th + DIM.logeOffset / rr), cx = rr * Math.sin(a), cy = rr * Math.cos(a);
      const rot = facing(-cx, -cy), t = (rot * Math.PI) / 180, cnt = Math.min(per, left), eid = `italian:loge:${bi}`;
      left -= cnt;
      scn.enclosures.push({ id: eid, cx, cy, rot, w: 1.5, h: 1.6, label: `L${bi + 1}`, zone: 'loge' });
      for (let j = 0; j < cnt; j++) {
        const [lx, ly] = local[j];
        scn.seats.push({
          x: cx + lx * Math.cos(t) - ly * Math.sin(t), y: cy + lx * Math.sin(t) + ly * Math.cos(t), rot, side: 'loge', kind: 'chair',
          w: DIM.chairW, d: DIM.chairD, zone: 'loge', group: eid, id: `${eid}:${j}`, name: `Loge ${bi + 1} · Place ${j + 1}`, short: j + 1
        });
      }
      logesEnd = Math.max(logesEnd, rr + 1.1);
      bi++;
    }
    scn.meta.loges = bi;
  };
  const nextLevel = () => {
    closeBand();
    if (!logesDone) placeLoges();
    r = Math.max(r - py, logesEnd) + DIM.levelGap;
    li++; lvRows = 0;
    levelLabel();
  };

  levelLabel();
  demands.forEach((z, zi) => {
    let left = z.need;
    if (zi > 0 && lvRows > 0) r += DIM.arcZoneGap;
    openBand(z.id);
    while (left > 0) {
      if (lvRows >= levels[li].maxRows) { nextLevel(); openBand(z.id); }
      const th = levels[li].theta, slots = arcSlots(r, th, pitch), k = Math.min(slots.length, left), start = Math.floor((slots.length - k) / 2);
      for (let s = start; s < start + k; s++) {
        const a = slots[s], x = r * Math.sin(a), y = r * Math.cos(a);
        scn.seats.push({
          x, y, rot: facing(-x, -y), side: 'arc', kind: 'chair', w: DIM.chairW, d: DIM.chairD, zone: z.id, group: `row${rowIdx}`,
          id: `${L.id}:r${rowIdx}:s${s}`, name: (levels[li].name ? `${levels[li].name} · ` : '') + `Rang ${rowName(rowIdx)} · Siège ${s + 1}`, short: s + 1
        });
      }
      const la = -(th + 0.42 / r);
      scn.rowLabels.push({ x: r * Math.sin(la), y: r * Math.cos(la), text: rowName(rowIdx) });
      if (cur.band) cur.band.rLast = r; r += py; lvRows++; rowIdx++; left -= k;
      if (li === 0) parterreRows++; else balconyRows++;
    }
    closeBand();
  });
  if (!logesDone) placeLoges();
  scn.meta = { ...scn.meta, rows: rowIdx, parterreRows, balconyRows, levels: li + 1 };
  return scn;
}
