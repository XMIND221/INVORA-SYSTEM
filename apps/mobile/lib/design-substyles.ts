import type { GraphicSystemId } from '@/lib/design-graphic-systems';

/** Sous-style exclusif — raffine une variante sans changer son système graphique */
export type SubStyle = {
  id: string;
  systemId: GraphicSystemId;
  index: number;
  label: string;
  description: string;
  /** Modificateurs visuels (pas une nouvelle palette) */
  modifiers: {
    titleScale: number;
    ornamentScale: number;
    photoOverlayDelta: number;
    borderRadiusDelta: number;
    spacingScale: number;
    qrScale: number;
    accentWeight: 'light' | 'normal' | 'bold';
  };
};

const BASE_MODIFIERS: SubStyle['modifiers'] = {
  titleScale: 1,
  ornamentScale: 1,
  photoOverlayDelta: 0,
  borderRadiusDelta: 0,
  spacingScale: 1,
  qrScale: 1,
  accentWeight: 'normal',
};

function subs(
  systemId: GraphicSystemId,
  entries: [string, string, Partial<SubStyle['modifiers']>][],
): SubStyle[] {
  return entries.map(([label, description, mods], i) => ({
    id: `${systemId}-${i + 1}`,
    systemId,
    index: i + 1,
    label,
    description,
    modifiers: { ...BASE_MODIFIERS, ...mods },
  }));
}

/** 5 sous-styles exclusifs par système graphique (30 au total) */
export const SUB_STYLES: Record<GraphicSystemId, SubStyle[]> = {
  prestige: subs('prestige', [
    ['Royal', 'Cadre pourpre monumental · titre centré majestueux', { ornamentScale: 1.1, titleScale: 1.05, accentWeight: 'bold' }],
    ['Diamond', 'Angles précis · géométrie diamant', { borderRadiusDelta: -2, ornamentScale: 1.25, titleScale: 1.02 }],
    ['Imperial', 'Overlay dense · contraste impérial', { photoOverlayDelta: 0.12, titleScale: 1.08, accentWeight: 'bold' }],
    ['Luxury', 'Ornement amplifié · respiration luxe', { ornamentScale: 1.35, spacingScale: 1.12, accentWeight: 'bold' }],
    ['Signature', 'Marbre & velvet · signature feutrée', { borderRadiusDelta: 6, spacingScale: 1.15, photoOverlayDelta: -0.08 }],
  ]),
  royal: subs('royal', [
    ['Heritage', 'Motifs discrets · élégance traditionnelle africaine', { ornamentScale: 0.85, spacingScale: 1.1 }],
    ['Dakar', 'Bande kente · énergie côtière · titre à gauche', { ornamentScale: 1.25, titleScale: 1.06 }],
    ['Sahel', 'Tons terre · chaleur sahélienne', { photoOverlayDelta: 0.06, titleScale: 1, accentWeight: 'bold' }],
    ['Kente', 'Motif kente maximal · impact visuel', { ornamentScale: 1.5, accentWeight: 'bold', titleScale: 1.08 }],
    ['Prestige', 'Wax premium · luxe contemporain africain', { ornamentScale: 1.15, spacingScale: 1.08, qrScale: 1.05 }],
  ]),
  minimal: subs('minimal', [
    ['Pure White', 'Grille stricte · zéro ornement', { ornamentScale: 0, spacingScale: 1.2 }],
    ['Swiss', 'Typo serrée · alignement gauche', { titleScale: 0.92, spacingScale: 0.95 }],
    ['Editorial', 'Grands blancs · titre léger', { titleScale: 1.1, spacingScale: 1.25 }],
    ['Mono Line', 'Filets fins · hiérarchie linéaire', { borderRadiusDelta: 0, accentWeight: 'light' }],
    ['Soft Gray', 'Fond neutre · contraste réduit', { photoOverlayDelta: 0.1, titleScale: 1 }],
  ]),
  luxury: subs('luxury', [
    ['Black Tie', 'Noir absolu · diamant corner', { ornamentScale: 1.1, photoOverlayDelta: 0.1 }],
    ['Feuille pourpre', 'Accents lavande renforcés', { accentWeight: 'bold', ornamentScale: 1.25 }],
    ['Diamond Cut', 'Angles vifs · géométrie forte', { borderRadiusDelta: -4, titleScale: 1.05 }],
    ['Midnight', 'Bleu nuit · mystère', { photoOverlayDelta: 0.12, titleScale: 1.02 }],
    ['Platinum', 'Argenté · sobriété extrême', { ornamentScale: 0.7, spacingScale: 1.15 }],
  ]),
  crystal: subs('crystal', [
    ['Frost', 'Verre givré · flou léger', { photoOverlayDelta: 0.05, borderRadiusDelta: 4 }],
    ['Prism', 'Dispersion lumineuse · accents froids', { ornamentScale: 1.2, accentWeight: 'bold' }],
    ['Ice', 'Blanc glacé · transparence', { photoOverlayDelta: -0.08, spacingScale: 1.1 }],
    ['Aurora', 'Dégradé mesh · mouvement', { titleScale: 1.06, qrScale: 1.05 }],
    ['Sapphire', 'Bleu profond · élégance tech', { photoOverlayDelta: 0.06, titleScale: 0.97 }],
  ]),
  future: subs('future', [
    ['Terminal', 'Grille néon · mono strict', { ornamentScale: 1, accentWeight: 'bold' }],
    ['Glitch', 'Effet cyber · titre décalé', { titleScale: 1.08, borderRadiusDelta: 2 }],
    ['Hologram', 'Verre + néon · QR flottant', { qrScale: 1.15, ornamentScale: 0.9 }],
    ['Matrix', 'Motif circuit dense', { ornamentScale: 1.4, spacingScale: 0.9 }],
    ['Pulse', 'Glow accent · respiration', { accentWeight: 'bold', photoOverlayDelta: -0.05 }],
  ]),
};

export function subStylesForSystem(systemId: GraphicSystemId): SubStyle[] {
  return SUB_STYLES[systemId] ?? SUB_STYLES.prestige;
}

export function defaultSubStyle(systemId: GraphicSystemId): SubStyle {
  return subStylesForSystem(systemId)[0]!;
}

export function findSubStyle(systemId: GraphicSystemId, subStyleId?: string | null): SubStyle {
  const list = subStylesForSystem(systemId);
  if (subStyleId) {
    const hit = list.find((s) => s.id === subStyleId);
    if (hit) return hit;
  }
  return list[0]!;
}
