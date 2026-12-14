import type { GraphicSystemId } from '@/lib/design-graphic-systems';
import { graphicSystemIdForVariant } from '@/lib/design-identity-engine';
import type { VariantPreset } from '@/lib/creative-variants';
import { resolveVisualDna } from '@/lib/variant-visual-dna';

export type VariantDna = {
  systemId: GraphicSystemId;
  layout: string;
  typography: string;
  composition: string;
  frame: string;
  qrPlacement: string;
  mood: string;
  density: string;
  grid: string;
  paletteDirection: string;
};

const DNA_BY_SYSTEM: Record<GraphicSystemId, Omit<VariantDna, 'systemId'>> = {
  prestige: {
    layout: 'Centré · minimal',
    typography: 'Serif luxe · or',
    composition: 'Hiérarchie classique',
    frame: 'Cadre fin pourpre',
    qrPlacement: 'Bas droite discret',
    mood: 'Luxe sobre',
    density: 'Aérée',
    grid: '1 colonne centrée',
    paletteDirection: 'Or sur noir profond',
  },
  royal: {
    layout: 'Bandeau culturel',
    typography: 'Serif + motifs',
    composition: 'Cadres africains',
    frame: 'Motifs géométriques',
    qrPlacement: 'Cartouche latérale',
    mood: 'Royal African',
    density: 'Riche · ornements',
    grid: 'Bandeaux horizontaux',
    paletteDirection: 'Terre · pourpre · motifs',
  },
  minimal: {
    layout: 'Aéré · blanc',
    typography: 'Sans géométrique',
    composition: 'Grille épurée',
    frame: 'Aucun',
    qrPlacement: 'Sous-titre',
    mood: 'Editorial clean',
    density: 'Ultra légère',
    grid: 'Swiss 12 colonnes',
    paletteDirection: 'Monochrome + accent',
  },
  luxury: {
    layout: 'Contraste fort',
    typography: 'Sans bold + or',
    composition: 'Pleine largeur',
    frame: 'Ligne premium',
    qrPlacement: 'Stub billet',
    mood: 'Luxury Black',
    density: 'Contraste élevé',
    grid: 'Split hero / détails',
    paletteDirection: 'Noir · pourpre · blanc',
  },
  crystal: {
    layout: 'Glass layers',
    typography: 'Fine sans',
    composition: 'Transparence',
    frame: 'Blur glass',
    qrPlacement: 'Carte flottante',
    mood: 'Crystal',
    density: 'Couches flottantes',
    grid: 'Cartes superposées',
    paletteDirection: 'Bleu nuit · glass',
  },
  future: {
    layout: 'Asymétrique',
    typography: 'Mono tech',
    composition: 'Split diagonal',
    frame: 'Néon contour',
    qrPlacement: 'Terminal coin',
    mood: 'Future neon',
    density: 'Compacte tech',
    grid: 'Diagonal split',
    paletteDirection: 'Néon · dark mode',
  },
};

export function variantDna(variant: VariantPreset): VariantDna {
  const systemId = graphicSystemIdForVariant(variant);
  const base = DNA_BY_SYSTEM[systemId];
  return { systemId, ...base };
}

export function variantDnaSummary(variant: VariantPreset): string {
  const d = variantDna(variant);
  return `${d.layout} · ${d.mood}`;
}

/** Score V3 — reconnaissance visuelle sans lire le nom */
export function variantDifferentiationScore(variant: VariantPreset, subStyleId?: string | null): number {
  return resolveVisualDna(variant, 'affiche', '', subStyleId).differentiationScore;
}
