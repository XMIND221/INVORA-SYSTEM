// @ts-nocheck
/* INVORA · Plan de salle — validation géométrique d'un plan calculé (pixels). */
import type { Hit, Plan, PlanSeat, Validation } from './types';

export function distToHit(q: { x: number; y: number }, h: Hit): number {
  if (h.kind === 'circle') return Math.hypot(q.x - h.cx, q.y - h.cy) - h.r;
  const dx = Math.max(h.x - q.x, 0, q.x - (h.x + h.w)), dy = Math.max(h.y - q.y, 0, q.y - (h.y + h.h));
  return dx === 0 && dy === 0 ? -1 : Math.hypot(dx, dy);
}

function proj(q: PlanSeat, t: number): number {
  const r = (q.rot * Math.PI) / 180 - t;
  return (q.w / 2) * Math.abs(Math.cos(r)) + (q.d / 2) * Math.abs(Math.sin(r));
}

/** Chevauchement de deux sièges : théorème des axes séparateurs sur deux rectangles orientés. */
export function seatsOverlap(a: PlanSeat, b: PlanSeat, tol: number): boolean {
  const dx = b.x - a.x, dy = b.y - a.y, d2 = dx * dx + dy * dy, lim = (Math.hypot(a.w, a.d) + Math.hypot(b.w, b.d)) / 2;
  if (d2 > lim * lim) return false;
  if (a.kind === 'stand' || b.kind === 'stand') return Math.sqrt(d2) < (a.w + b.w) / 2 - tol;
  const axes = [a.rot, a.rot + 90, b.rot, b.rot + 90];
  for (const ax of axes) {
    const t = (ax * Math.PI) / 180;
    if (Math.abs(dx * Math.cos(t) + dy * Math.sin(t)) >= proj(a, t) + proj(b, t) - tol) return false;
  }
  return true;
}

export function validatePlan(plan: Plan): Validation {
  const s = plan.scale, tol = 0.5, seats = plan.seats, W = plan.canvas.w, H = plan.canvas.h;
  const r = { capacity: 0, count: 0, inside: 0, seatTable: 0, seatSeat: 0, tableTable: 0, zones: 0 };

  if (plan.expected != null && plan.capacity !== plan.expected) r.capacity = 1;
  (Object.keys(plan.alloc) as (keyof typeof plan.alloc)[]).forEach((z) => { if ((plan.counts[z] || 0) !== plan.alloc[z]) r.count++; });

  let maxHr = 0;
  seats.forEach((q) => {
    const hr = Math.hypot(q.w, q.d) / 2;
    maxHr = Math.max(maxHr, hr);
    if (q.x - hr < 0 || q.y - hr < 0 || q.x + hr > W || q.y + hr > H) r.inside++;
    const need = q.d / 2 + 0.02 * s;
    for (const tb of plan.tables) {
      const b = tb.box;
      if (q.x < b.x - hr || q.x > b.x + b.w + hr || q.y < b.y - hr || q.y > b.y + b.h + hr) continue;
      if (tb.hits.some((h) => distToHit(q, h) < need - tol)) { r.seatTable++; return; }
    }
  });

  // Grille spatiale : chaque siège n'est comparé qu'à ses voisins.
  const cell = Math.max(2 * maxHr, 1), grid = new Map<string, number[]>();
  seats.forEach((q, i) => {
    const key = `${Math.floor(q.x / cell)},${Math.floor(q.y / cell)}`;
    const list = grid.get(key);
    if (list) list.push(i); else grid.set(key, [i]);
  });
  seats.forEach((a, ia) => {
    const gx = Math.floor(a.x / cell), gy = Math.floor(a.y / cell);
    for (let dx = -1; dx <= 1; dx++) for (let dy = -1; dy <= 1; dy++) {
      const list = grid.get(`${gx + dx},${gy + dy}`);
      if (list) for (const ib of list) if (ib > ia && seatsOverlap(a, seats[ib], tol)) r.seatSeat++;
    }
  });

  type Box = { x: number; y: number; w: number; h: number };
  const boxHit = (A: Box, B: Box) => A.x < B.x + B.w - tol && B.x < A.x + A.w - tol && A.y < B.y + B.h - tol && B.y < A.y + A.h - tol;
  for (let i = 0; i < plan.tables.length; i++) for (let j = i + 1; j < plan.tables.length; j++) {
    if (boxHit(plan.tables[i].box, plan.tables[j].box)) r.tableTable++;
  }
  for (let i = 0; i < plan.bands.length; i++) for (let j = i + 1; j < plan.bands.length; j++) {
    const A = plan.bands[i], B = plan.bands[j];
    if (A.kind === 'rect' && B.kind === 'rect' ? boxHit(A, B) : (A.kind === 'arc' && B.kind === 'arc' && A.r1 < B.r2 - tol && B.r1 < A.r2 - tol)) r.zones++;
  }
  const groups = new Map<string, string>();
  seats.forEach((q) => {
    if (!q.group) return;
    const z = groups.get(q.group);
    if (z && z !== q.zone) r.zones++;
    groups.set(q.group, q.zone);
  });

  const checks = [
    { id: 'capacity', label: 'Capacité = tables × places', pass: r.capacity === 0, n: r.capacity },
    { id: 'count', label: 'Tous les invités placés dans leur zone', pass: r.count === 0, n: r.count },
    { id: 'inside', label: 'Tous les sièges dans la salle', pass: r.inside === 0, n: r.inside },
    { id: 'seatTable', label: 'Aucun siège sur une table', pass: r.seatTable === 0, n: r.seatTable },
    { id: 'seatSeat', label: 'Aucun siège superposé', pass: r.seatSeat === 0, n: r.seatSeat },
    { id: 'tableTable', label: 'Aucune table superposée', pass: r.tableTable === 0, n: r.tableTable },
    { id: 'zones', label: 'Zones séparées, aucune table partagée', pass: r.zones === 0, n: r.zones }
  ];
  return { ok: checks.every((c) => c.pass), checks, issues: checks.reduce((n, c) => n + c.n, 0) };
}
