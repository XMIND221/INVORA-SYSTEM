import QRCode from 'qrcode';

/**
 * QR « médaillon » INVORA : QR circulaire. Le code lisible est au centre, logo
 * au milieu, et le reste du disque est rempli de modules décoratifs sur la même
 * grille, du même style : le cercle entier paraît être le QR.
 *
 * Règles de lisibilité (ne pas assouplir) :
 * - modules de données sombres, quasi carrés (coins légèrement arrondis) ;
 * - yeux de repérage en carrés à peine arrondis : le rapport 1:1:3:1:1 reste intact ;
 * - bande blanche de 2 modules entre le code et les modules décoratifs ;
 * - modules décoratifs à ~50 % de densité, jusqu'au bord du disque ;
 * - logo central limité à ~3 % des modules, correction d'erreur M (QR plus petit).
 */
export type MedallionQrGeometry = {
  /** viewBox centré sur 0,0 */
  viewBox: string;
  /** rayon du disque blanc */
  radius: number;
  /** modules de données */
  data: string;
  /** yeux de repérage (fill-rule evenodd) */
  eyes: string;
  /** modules décoratifs qui remplissent le disque autour du code */
  ornament: string;
  /** rayon de la pastille centrale du logo */
  logoRadius: number;
};

/**
 * Réglages validés par test de décodage (flou, perspective, bruit, petite taille,
 * plusieurs tirages du remplissage) : bande blanche de 2 modules, yeux à peine
 * arrondis (0.3), modules 0.94 / arrondi 0.22. Sans bande (0) la lecture chute
 * de moitié ; des yeux très arrondis (>= 0.8) font échouer les lecteurs stricts.
 */
const QUIET = 2;
const FILL_DENSITY = 0.5;
const EYE_ROUND = 0.3;

function roundedRect(x: number, y: number, w: number, h: number, r: number): string {
  const rr = Math.min(r, w / 2, h / 2);
  return (
    `M${x + rr} ${y}h${w - 2 * rr}a${rr} ${rr} 0 0 1 ${rr} ${rr}v${h - 2 * rr}` +
    `a${rr} ${rr} 0 0 1 ${-rr} ${rr}h${-(w - 2 * rr)}a${rr} ${rr} 0 0 1 ${-rr} ${-rr}` +
    `v${-(h - 2 * rr)}a${rr} ${rr} 0 0 1 ${rr} ${-rr}z`
  );
}

function hash(value: string): number {
  let h = 2166136261;
  for (let i = 0; i < value.length; i++) {
    h ^= value.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function mulberry(seed: number): () => number {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function buildMedallionQr(value: string): MedallionQrGeometry {
  const qr = QRCode.create(value || ' ', { errorCorrectionLevel: 'M' });
  const n = qr.modules.size;
  const half = n / 2;
  const isDark = (r: number, k: number) => Boolean(qr.modules.get(r, k));
  const inFinder = (r: number, k: number) =>
    (r < 7 && k < 7) || (r < 7 && k >= n - 7) || (r >= n - 7 && k < 7);

  // Pastille du logo : ~3 % des modules, centrée.
  const logoRadius = Math.max(3, n * 0.095);

  let data = '';
  for (let r = 0; r < n; r++) {
    for (let k = 0; k < n; k++) {
      if (inFinder(r, k) || !isDark(r, k)) continue;
      const cx = k + 0.5 - half;
      const cy = r + 0.5 - half;
      if (Math.hypot(cx, cy) < logoRadius + 0.35) continue;
      data += roundedRect(k - half + 0.03, r - half + 0.03, 0.94, 0.94, 0.22);
    }
  }

  let eyes = '';
  ([[0, 0], [0, n - 7], [n - 7, 0]] as const).forEach(([r0, k0]) => {
    const x = k0 - half;
    const y = r0 - half;
    eyes += roundedRect(x, y, 7, 7, EYE_ROUND) + roundedRect(x + 1, y + 1, 5, 5, EYE_ROUND * 0.6);
    eyes += roundedRect(x + 2, y + 2, 3, 3, EYE_ROUND * 0.5);
  });

  // Disque au plus près : les coins du code et sa bande blanche y tiennent juste.
  const radius = (half + QUIET) * Math.SQRT2 + 0.8;

  // Remplissage sur la grille du code (mêmes modules), hors code + bande blanche.
  const rnd = mulberry(hash(value));
  let ornament = '';
  const ext = Math.ceil(radius - half) + 1;
  for (let r = -ext; r < n + ext; r++) {
    for (let k = -ext; k < n + ext; k++) {
      if (r >= -QUIET && r < n + QUIET && k >= -QUIET && k < n + QUIET) continue;
      const cx = k + 0.5 - half;
      const cy = r + 0.5 - half;
      if (Math.hypot(cx, cy) > radius - 0.9) continue;
      if (rnd() > FILL_DENSITY) continue;
      ornament += roundedRect(k - half + 0.03, r - half + 0.03, 0.94, 0.94, 0.22);
    }
  }

  const box = Math.ceil(radius + 0.5);
  return {
    viewBox: `${-box} ${-box} ${box * 2} ${box * 2}`,
    radius,
    data,
    eyes,
    ornament,
    logoRadius,
  };
}

/**
 * Abrège la signature d'un QR live (`?s=<64 hex>&t=`) à 20 hex (80 bits) :
 * QR plus court donc modules plus gros. Le serveur accepte ce préfixe pour le
 * QR live uniquement (migration 20261210000002). Tout autre QR reste inchangé.
 */
export function compactLiveQrPayload(payload: string): string {
  return payload.replace(/([?&]s=)([0-9a-f]{20})[0-9a-f]+(&t=\d+)/i, '$1$2$3');
}
