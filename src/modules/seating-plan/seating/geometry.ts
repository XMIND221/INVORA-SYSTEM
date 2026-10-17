// @ts-nocheck
/* INVORA · Plan de salle — géométrie des groupes (placement des sièges autour d'une table).
 * Chaque constructeur renvoie un groupe centré sur (0,0), en mètres.
 * rot : rotation (°) du siège ; 0 = le siège regarde vers le haut (−y), vers la scène.
 */
import { DIM, EXT, HALF_DIAG, SEAT_OFF } from './catalog';
import type { Group, GroupSeat, LayoutId } from './types';

export function deg(r: number): number { return (r * 180) / Math.PI; }
/** Angle d'un siège qui regarde dans la direction (fx, fy). */
export function facing(fx: number, fy: number): number { return deg(Math.atan2(fx, -fy)); }

export function rowName(i: number): string {
  let s = '';
  let k = i + 1;
  while (k > 0) { const m = (k - 1) % 26; s = String.fromCharCode(65 + m) + s; k = Math.floor((k - 1) / 26); }
  return s;
}

/** n sièges à pas angulaire régulier (span / n) autour d'un cercle de rayon R, à partir de a0 (°). */
export function ring(n: number, R: number, a0: number, span: number, stand = false): { seats: GroupSeat[]; rs: number } {
  const rs = R + (stand ? DIM.clearance + DIM.standD / 2 + 0.08 : SEAT_OFF);
  const seats: GroupSeat[] = [];
  for (let i = 0; i < n; i++) {
    const a = ((a0 + ((i + 0.5) * span) / n) * Math.PI) / 180;
    const x = rs * Math.cos(a), y = rs * Math.sin(a);
    seats.push(stand
      ? { x, y, rot: facing(-x, -y), side: 'ring', kind: 'stand', w: DIM.standD, d: DIM.standD }
      : { x, y, rot: facing(-x, -y), side: 'ring', kind: 'chair', w: DIM.chairW, d: DIM.chairD });
  }
  return { seats, rs };
}

function circleGroup(R: number, rg: { seats: GroupSeat[]; rs: number }, extra = 0): Group {
  const half = rg.rs + HALF_DIAG + 0.02 + extra;
  return {
    w: 2 * half, h: 2 * half,
    shape: { kind: 'rr', x: -R, y: -R, w: 2 * R, h: 2 * R, r: R },
    hits: [{ kind: 'circle', cx: 0, cy: 0, r: R }],
    seats: rg.seats, label: { x: 0, y: 0 }, tableSize: 2 * R
  };
}

/** Table ronde : N sièges à 360°/N, rayon proportionnel au nombre de convives. */
export function buildRound(n: number): Group {
  const R = Math.max(0.5, (n * DIM.pitch) / (2 * Math.PI));
  return circleGroup(R, ring(n, R, -90 - 180 / n, 360));
}
/** Cabaret : places sur 240°, l'arc de 120° face à la scène reste libre. */
export function buildCabaret(n: number): Group {
  const R = Math.max(0.5, (n * DIM.pitch) / ((2 * Math.PI * 2) / 3));
  return circleGroup(R, ring(n, R, -30, 240));
}
/** Mange-debout : invités debout autour d'un guéridon. */
export function buildCocktail(n: number): Group {
  const R = DIM.cocktailR;
  return circleGroup(R, ring(n, R, -90 - 180 / n, 360, true), 0.3);
}

/** Sièges sur les 4 côtés d'un rectangle L × D ; c = [haut, droite, bas, gauche].
 *  Chaque côté est découpé en cases égales : jamais de siège dans un coin. */
export function sideSeats(L: number, D: number, c: [number, number, number, number]): GroupSeat[] {
  const s: GroupSeat[] = [], o = SEAT_OFF;
  for (let i = 0; i < c[0]; i++) s.push({ x: -L / 2 + ((i + 0.5) * L) / c[0], y: -D / 2 - o, rot: 180, side: 'top' });
  for (let i = 0; i < c[1]; i++) s.push({ x: L / 2 + o, y: -D / 2 + ((i + 0.5) * D) / c[1], rot: -90, side: 'right' });
  for (let i = 0; i < c[2]; i++) s.push({ x: L / 2 - ((i + 0.5) * L) / c[2], y: D / 2 + o, rot: 0, side: 'bottom' });
  for (let i = 0; i < c[3]; i++) s.push({ x: -L / 2 - o, y: D / 2 - ((i + 0.5) * D) / c[3], rot: 90, side: 'left' });
  return s;
}

function boxGroup(L: number, D: number, counts: [number, number, number, number]): Group {
  return {
    w: L + 2 * EXT, h: D + 2 * EXT,
    shape: { kind: 'rr', x: -L / 2, y: -D / 2, w: L, h: D, r: DIM.corner },
    hits: [{ kind: 'rect', x: -L / 2, y: -D / 2, w: L, h: D }],
    seats: sideSeats(L, D, counts), label: { x: 0, y: 0 }, tableSize: Math.min(L, D)
  };
}

/** Table rectangulaire : grands côtés proportionnels aux places, 1 ou 2 places en bout. */
export function buildRect(n: number, ends?: number): Group {
  const e = ends ?? (n >= 14 ? 2 : 1);
  const long = n - 2 * e, top = Math.ceil(long / 2), bot = long - top;
  return boxGroup(Math.max(1.2, top * DIM.pitch), Math.max(DIM.rectDepth, e * DIM.pitch + 0.1), [top, e, bot, e]);
}

/** Table carrée : quatre côtés équilibrés, le surplus va d'abord aux côtés opposés. */
export function buildSquare(n: number): Group {
  const base = Math.floor(n / 4), extra = n % 4;
  const c: [number, number, number, number] = [base, base, base, base];
  const order = [0, 2, 1, 3];
  for (let i = 0; i < extra; i++) c[order[i]]++;
  const S = Math.max(0.9, Math.max(...c) * DIM.pitch);
  return boxGroup(S, S, c);
}

/** U : deux branches et un fond, côté supérieur ouvert. */
export function buildU(n: number): Group {
  let kb = Math.max(2, Math.round(n * 0.3));
  const ka = Math.floor((n - kb) / 2);
  kb = n - 2 * ka;
  const d = DIM.uDepth, Lb = Math.max(kb * DIM.pitch, 1.6), La = ka * DIM.pitch, W = Lb + 2 * d, H = La + d, o = SEAT_OFF;
  const seats: GroupSeat[] = [];
  for (let i = 0; i < ka; i++) seats.push({ x: -W / 2 - o, y: -H / 2 + (i + 0.5) * DIM.pitch, rot: 90, side: 'left' });
  for (let i = 0; i < kb; i++) seats.push({ x: -Lb / 2 + ((i + 0.5) * Lb) / kb, y: H / 2 + o, rot: 0, side: 'bottom' });
  for (let i = 0; i < ka; i++) seats.push({ x: W / 2 + o, y: -H / 2 + La - (i + 0.5) * DIM.pitch, rot: -90, side: 'right' });
  return {
    w: W + 2 * EXT, h: H + 2 * EXT,
    shape: { kind: 'u', W, H, d },
    hits: [
      { kind: 'rect', x: -W / 2, y: -H / 2, w: d, h: H },
      { kind: 'rect', x: W / 2 - d, y: -H / 2, w: d, h: H },
      { kind: 'rect', x: -W / 2, y: H / 2 - d, w: W, h: d }
    ],
    seats, label: { x: 0, y: -d / 2 }, tableSize: Math.min(Lb, La)
  };
}

export const GROUP_BUILDERS: Partial<Record<LayoutId, (n: number) => Group>> = {
  round: buildRound,
  cabaret: buildCabaret,
  rect: (n) => buildRect(n),
  square: buildSquare,
  imperial: (n) => buildRect(n, 1),
  u: buildU,
  cocktail: buildCocktail
};
