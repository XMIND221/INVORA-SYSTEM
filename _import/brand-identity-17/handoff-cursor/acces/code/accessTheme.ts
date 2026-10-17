// Couleurs dérivées d'un type d'accès (même calcul que la maquette).
import data from '../access-types.json';
export type AccessType = (typeof data.types)[number];
const N = data.night;
const hx = (h: string) => { const n = parseInt(h.slice(1), 16); return [(n >> 16) & 255, (n >> 8) & 255, n & 255]; };
export const mix = (a: string, b: string, t: number) => { const A = hx(a), B = hx(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',') + ')'; };
export const rgba = (h: string, a: number) => 'rgba(' + hx(h).join(',') + ',' + a + ')';

export function accessTheme(t: AccessType) {
  const c = t.color;
  const m = t.metal ? (data.metals as Record<string, { name: string; stops: string[] }>)[t.metal] : null;
  const stops: string[] = m ? m.stops : ['#FFFFFF', mix(c, '#FFFFFF', 0.35), c, mix(c, '#FFFFFF', 0.6)];
  return {
    stops,                                                   // dégradé de l'emblème et de la porte
    finish: m ? m.name : null,                               // "OR", "PLATINE"… ou null
    tileBg: [mix(c, N, 0.88), mix(c, N, 0.72), mix(c, N, 0.38), mix(c, N, 0.18)] as const, // locations 0 / .34 / .72 / 1, angle 125°
    passBg: [mix(c, N, 0.3), mix(c, N, 0.66), mix(c, N, 0.9)] as const,                    // locations 0 / .48 / 1, vertical
    glow: rgba(c, m ? 0.42 : 0.55),
    glowSoft: rgba(c, 0.2),
    tint: rgba(c, 0.16),
    rim: m ? rgba(stops[1], 0.7) : rgba(c, 0.42),
    ink: m ? stops[1] : mix(c, '#FFFFFF', 0.25),
    dot: m ? stops[1] : c,
  };
}
export const ACCESS_TYPES = data.types;
export const GATE_PATH = data.gatePath;
