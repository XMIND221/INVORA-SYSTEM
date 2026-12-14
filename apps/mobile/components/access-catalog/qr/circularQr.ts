// INVORA — QR circulaire : géométrie pure (aucune dépendance UI).
// Un vrai QR (ISO 18004) au centre, entouré de points décoratifs jusqu'au bord du disque.
// Toutes les coordonnées sont en "modules", centrées sur (0, 0). viewBox = `${-radius} ${-radius} ${2*radius} ${2*radius}`.
// Source de vérité visuelle : INVORA QR Circulaire.dc.html (même algorithme, mêmes sorties).
import qrcodeLib from 'qrcode-generator';

function qrFactory(): any {
  const lib: any = qrcodeLib;
  if (typeof lib === 'function') return lib;
  if (typeof lib?.default === 'function') return lib.default;
  if (typeof lib?.qrcode === 'function') return lib.qrcode;
  throw new Error('qrcode-generator factory missing');
}

function utf8Bytes(s: string): number[] {
  const encoded = encodeURIComponent(s);
  const bytes: number[] = [];
  for (let i = 0; i < encoded.length; i++) {
    if (encoded.charCodeAt(i) === 37) {
      bytes.push(parseInt(encoded.slice(i + 1, i + 3), 16));
      i += 2;
    } else {
      bytes.push(encoded.charCodeAt(i));
    }
  }
  return bytes;
}

const qrcode: any = qrFactory();

export type EyeShape = 'round' | 'rounded';
export type ECLevel = 'L' | 'M' | 'Q' | 'H';

export type CircularQROptions = {
  ecLevel?: ECLevel;     // défaut 'H' (30 %) — ne pas descendre si le symbole central est affiché
  eyes?: EyeShape;       // 'round' = repères en cercles concentriques (défaut), 'rounded' = carrés arrondis
  logo?: boolean;        // dégage le centre pour le symbole INVORA (désactivé automatiquement en version ≥ 7)
  quietBand?: number;    // modules vides entre le carré et les points décoratifs (0 par défaut, 1 = prudence max)
  dot?: number;          // diamètre d'un point, en modules (0.86 par défaut)
};

export type CircularQRGeometry = {
  modules: number;       // taille du QR réel (N × N)
  version: number;
  radius: number;        // rayon du disque, en modules
  viewBox: string;
  data: string;          // path : points de données (encre)
  ornament: string;      // path : points décoratifs (encre ou cuivre)
  eyes: string;          // path : 3 repères + motifs d'alignement, pleins (encre)
  logo: string;          // path : symbole INVORA centré ('' si absent)
  logoRadius: number;    // rayon du symbole officiel, en modules (0 si absent)
};

const ALIGN: number[][] = [[],[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]];

const f3 = (n: number) => Math.round(n * 1000) / 1000;

// Cercle orienté (cw = sens horaire). Les trous sont tracés en sens inverse → règle "nonzero", pas besoin de fillRule.
const circ = (x: number, y: number, r: number, cw: boolean) => {
  const s = cw ? 1 : 0;
  return `M${f3(x - r)} ${f3(y)}a${f3(r)} ${f3(r)} 0 1 ${s} ${f3(2 * r)} 0a${f3(r)} ${f3(r)} 0 1 ${s} ${f3(-2 * r)} 0Z`;
};

const rrect = (x: number, y: number, w: number, h: number, r: number, cw: boolean) => {
  const X = f3(x), Y = f3(y), W = f3(x + w), H = f3(y + h), xr = f3(x + r), yr = f3(y + r), wr = f3(x + w - r), hr = f3(y + h - r);
  const A = `A${f3(r)} ${f3(r)} 0 0 `;
  return cw
    ? `M${xr} ${Y}H${wr}${A}1 ${W} ${yr}V${hr}${A}1 ${wr} ${H}H${xr}${A}1 ${X} ${hr}V${yr}${A}1 ${xr} ${Y}Z`
    : `M${xr} ${Y}${A}0 ${X} ${yr}V${hr}${A}0 ${xr} ${H}H${wr}${A}0 ${W} ${hr}V${yr}${A}0 ${wr} ${Y}Z`;
};

// Symbole officiel INVORA (kit/symbol-*.svg, viewBox 10 10 80 80) recentré sur 0,0 ; rayon extérieur = 40 * k.
export const invoraSymbolPath = (k: number) => {
  const a = (v: number) => f3(v * k);
  return `M${a(-15)} ${a(-37.08)}A${a(40)} ${a(40)} 0 0 0 ${a(-15)} ${a(37.08)}L${a(-15)} ${a(28.27)}A${a(32)} ${a(32)} 0 0 1 ${a(-15)} ${a(-28.27)}Z`
    + `M${a(15)} ${a(-37.08)}A${a(40)} ${a(40)} 0 0 1 ${a(15)} ${a(37.08)}L${a(15)} ${a(28.27)}A${a(32)} ${a(32)} 0 0 0 ${a(15)} ${a(-28.27)}Z`
    + rrect(-4 * k, -37.08 * k, 8 * k, 74.16 * k, 4 * k, true);
};

// Aléatoire déterministe : le même token donne toujours le même disque.
const hash = (s: string) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; };
const mulberry = (seed: number) => () => {
  seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

let utf8Ready = false;

export function buildCircularQR(value: string, opts: CircularQROptions = {}): CircularQRGeometry {
  const { ecLevel = 'H', eyes: eyeShape = 'round', logo = true, quietBand = 0, dot = 0.86 } = opts;
  if (!utf8Ready) {
    const q = qrcode as any;
    const utf8 = q?.stringToBytesFuncs?.['UTF-8'];
    q.stringToBytes = typeof utf8 === 'function' ? utf8 : utf8Bytes;
    utf8Ready = true;
  }

  const qr = qrcode(0, ecLevel);
  qr.addData(value || ' ', 'Byte');
  qr.make();

  const N = qr.getModuleCount();
  const version = (N - 17) / 4;
  const c = N / 2;
  const R = N / Math.SQRT2 + 1.4;       // le disque contient le carré entier + marge
  const dr = dot / 2;
  const EYE_CLEAR = 2;                   // modules laissés vides autour des 3 repères (hors carré)

  const inFinder = (r: number, k: number) => (r < 7 && k < 7) || (r < 7 && k >= N - 7) || (r >= N - 7 && k < 7);

  // Motifs d'alignement : dessinés pleins (en pointillés, ils cassent la lecture).
  const P = ALIGN[version] || [];
  const last = P[P.length - 1];
  const aligns: [number, number][] = [];
  P.forEach(pr => P.forEach(pc => {
    if (!((pr === 6 && pc === 6) || (pr === 6 && pc === last) || (pr === last && pc === 6))) aligns.push([pr, pc]);
  }));
  const inAlign = (r: number, k: number) => aligns.some(([pr, pc]) => Math.abs(r - pr) <= 2 && Math.abs(k - pc) <= 2);

  // Poche centrale du symbole : ~5 % des modules, jamais sur un motif d'alignement.
  let rL = logo ? Math.max(2.2, N * 0.13) : 0;
  if (rL) {
    aligns.forEach(([pr, pc]) => {
      const dx = Math.max(0, Math.abs(pc + 0.5 - c) - 2.5), dy = Math.max(0, Math.abs(pr + 0.5 - c) - 2.5);
      rL = Math.min(rL, Math.hypot(dx, dy) - 0.5);
    });
    if (rL < 2) rL = 0;
  }

  let data = '', ornament = '', eyes = '';

  for (let r = 0; r < N; r++) for (let k = 0; k < N; k++) {
    if (inFinder(r, k) || inAlign(r, k) || !qr.isDark(r, k)) continue;
    const x = k + 0.5 - c, y = r + 0.5 - c;
    if (rL && Math.hypot(x, y) < rL) continue;
    data += circ(x, y, dr, true);
  }

  const q = quietBand, ext = Math.ceil(R - c) + 1, rnd = mulberry(hash(value)), lim = R - 0.55 - dr;
  const span = (v: number, a: number, b: number) => v >= a && v <= b;
  for (let r = -ext; r < N + ext; r++) for (let k = -ext; k < N + ext; k++) {
    const on = rnd() < 0.5;                                   // tirage avant tout filtre → motif stable
    if (r >= -q && r < N + q && k >= -q && k < N + q) continue; // carré du QR réel (+ bande calme)
    if (!on) continue;
    const x = k + 0.5 - c, y = r + 0.5 - c;
    if (Math.hypot(x, y) > lim) continue;
    if (span(r, -EYE_CLEAR, 8) && (span(k, -EYE_CLEAR, 8) || span(k, N - 9, N - 1 + EYE_CLEAR))) continue;
    if (span(r, N - 9, N - 1 + EYE_CLEAR) && span(k, -EYE_CLEAR, 8)) continue;
    ornament += circ(x, y, dr, true);
  }

  ([[0, 0], [0, N - 7], [N - 7, 0]] as const).forEach(([r0, k0]) => {
    const x0 = k0 - c, y0 = r0 - c, cx = x0 + 3.5, cy = y0 + 3.5;
    eyes += eyeShape === 'rounded'
      ? rrect(x0, y0, 7, 7, 2.2, true) + rrect(x0 + 1, y0 + 1, 5, 5, 1.4, false) + rrect(x0 + 2, y0 + 2, 3, 3, 0.9, true)
      : circ(cx, cy, 3.5, true) + circ(cx, cy, 2.5, false) + circ(cx, cy, 1.5, true);
  });
  aligns.forEach(([pr, pc]) => {
    const x0 = pc - 2 - c, y0 = pr - 2 - c, cx = pc + 0.5 - c, cy = pr + 0.5 - c;
    eyes += eyeShape === 'rounded'
      ? rrect(x0, y0, 5, 5, 1.5, true) + rrect(x0 + 1, y0 + 1, 3, 3, 0.8, false) + circ(cx, cy, 0.5, true)
      : circ(cx, cy, 2.5, true) + circ(cx, cy, 1.5, false) + circ(cx, cy, 0.5, true);
  });

  const rr = f3(R);
  return {
    modules: N,
    version,
    radius: rr,
    viewBox: `${-rr} ${-rr} ${f3(2 * R)} ${f3(2 * R)}`,
    data,
    ornament,
    eyes,
    logo: rL ? invoraSymbolPath((rL - 0.85) / 40) : '',
    logoRadius: rL ? f3(rL - 0.85) : 0,
  };
}
