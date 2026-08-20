import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { EVENT_SUBCATEGORIES, type SubcategoryGroupId } from '@/lib/event-subcategories';
import type { InvoraKitPalette } from '@/lib/kits/meta';
import type { MotherCardUniverse } from '@/lib/mother-card';
import {
  AMBIANCE_FAMILIES,
  ambianceById,
  type AmbianceRecord,
  type AmbianceTextureKind,
  type ContrastMode,
  type Palette,
} from '@/lib/studio/ambiance-catalog';
import { resolveStudioPalette } from '@/lib/studio/palette-contrast';

export type { AmbianceTextureKind, ContrastMode, Palette };

export type StudioColorPackId = 'original' | string;

/** @deprecated — textures pilotées par textureKind */
export type PremiumTextureId = AmbianceTextureKind | string;

export type StudioColorPackMeta = {
  id: StudioColorPackId;
  familyId?: string;
  label: string;
  subtitle: string;
  swatch: [string, string, string];
  textureId: string;
  textureKind: AmbianceTextureKind;
  textureOpacity: number;
  palette?: InvoraKitPalette;
  contrastMode?: ContrastMode;
};

export type StudioTune = {
  textScale: number;
  metaScale: number;
  colorPackId: StudioColorPackId;
  roleOverrides?: Partial<InvoraKitPalette>;
  motifOpacity: number;
  frameWeight: number;
  scrimStrength: number;
};

export const STUDIO_TUNE_DEFAULT: StudioTune = {
  textScale: 1,
  metaScale: 1,
  colorPackId: 'original',
  motifOpacity: 1,
  frameWeight: 1,
  scrimStrength: 1,
};

const ORIGINAL_PACK: StudioColorPackMeta = {
  id: 'original',
  label: 'Kit natif',
  subtitle: "Design d'origine",
  swatch: ['#B8893C', '#E8D9B5', '#FBF6EA'],
  textureId: 'none',
  textureKind: 'none',
  textureOpacity: 0,
};

function toPackMeta(a: AmbianceRecord): StudioColorPackMeta {
  return {
    id: a.id,
    familyId: a.familyId,
    label: a.label,
    subtitle: a.subtitle,
    swatch: a.swatch,
    textureId: a.textureId,
    textureKind: a.textureKind,
    textureOpacity: a.textureOpacity,
    palette: a.palette,
    contrastMode: a.contrastMode,
  };
}

/** Famille macro pour une sous-catégorie (ex. concert → culture_divertissement). */
export function subcategoryGroupForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse | null,
): SubcategoryGroupId {
  const matches = EVENT_SUBCATEGORIES.filter((s) => s.slug === slug);
  if (matches.length === 0) return 'business_pro';
  if (universe) {
    const scoped = matches.find((s) => s.universe === universe);
    if (scoped) return scoped.groupId;
  }
  return matches[0]!.groupId;
}

export function studioPacksForFamily(familyId: SubcategoryGroupId): StudioColorPackMeta[] {
  const family = AMBIANCE_FAMILIES.find((f) => f.id === familyId);
  if (!family) return [ORIGINAL_PACK];
  return [ORIGINAL_PACK, ...family.ambiances.map(toPackMeta)];
}

/** 11 choix : Kit natif + 10 ambiances de la famille de la catégorie. */
export function studioPacksForCategory(
  categorySlug: CreativeCategorySlug,
  universe?: MotherCardUniverse | null,
): StudioColorPackMeta[] {
  return studioPacksForFamily(subcategoryGroupForCategory(categorySlug, universe));
}

export function getColorPackMeta(packId: StudioColorPackId): StudioColorPackMeta {
  if (packId === 'original') return ORIGINAL_PACK;
  const a = ambianceById(packId);
  return a ? toPackMeta(a) : ORIGINAL_PACK;
}

export function colorPackTextureId(packId: StudioColorPackId): string {
  return getColorPackMeta(packId).textureId;
}

function paletteForPack(packId: StudioColorPackId): InvoraKitPalette | null {
  if (packId === 'original') return null;
  return ambianceById(packId)?.palette ?? null;
}

function finalizePalette(
  base: InvoraKitPalette,
  packed: InvoraKitPalette,
  contrastMode: ContrastMode = 'mixed',
  roleOverrides?: Partial<InvoraKitPalette>,
): InvoraKitPalette {
  const merged = roleOverrides ? { ...packed, ...roleOverrides } : packed;
  return resolveStudioPalette(merged, contrastMode);
}

export function applyStudioTuneToPalette(
  base: InvoraKitPalette,
  tune: StudioTune = STUDIO_TUNE_DEFAULT,
): InvoraKitPalette {
  if (tune.colorPackId === 'original') {
    const orig = { ...base };
    return tune.roleOverrides ? finalizePalette(base, orig, 'mixed', tune.roleOverrides) : orig;
  }
  const packed = paletteForPack(tune.colorPackId) ?? { ...base };
  const contrastMode = getColorPackMeta(tune.colorPackId).contrastMode ?? 'mixed';
  return finalizePalette(base, packed, contrastMode, tune.roleOverrides);
}

export function isStudioTuneDefault(tune: StudioTune): boolean {
  return (
    tune.textScale === STUDIO_TUNE_DEFAULT.textScale &&
    tune.metaScale === STUDIO_TUNE_DEFAULT.metaScale &&
    tune.colorPackId === STUDIO_TUNE_DEFAULT.colorPackId &&
    tune.motifOpacity === STUDIO_TUNE_DEFAULT.motifOpacity &&
    tune.frameWeight === STUDIO_TUNE_DEFAULT.frameWeight &&
    tune.scrimStrength === STUDIO_TUNE_DEFAULT.scrimStrength &&
    !tune.roleOverrides
  );
}

const LEGACY_PACK_MAP: Record<string, string> = {
  gold_ivory: 'gold_foil',
  deep_night: 'velvet_night',
  gala_night: 'velvet_night',
  soft_pastel: 'silk_blush',
  blush_silk: 'silk_blush',
  kente_vivid: 'kente_fete',
  kente_ceremony: 'kente_fete',
  monochrome: 'marble_vein',
  marble_chapel: 'marble_vein',
  high_contrast: 'champagne',
  champagne_editorial: 'champagne',
  rose_garden: 'petal_soft',
  ivory_veil: 'ivory_veil',
};

export function isAmbianceInFamily(packId: string, familyId: SubcategoryGroupId): boolean {
  if (packId === 'original') return true;
  return ambianceById(packId)?.familyId === familyId;
}

export function normalizeStudioTune(
  tune: StudioTune,
  categorySlug?: CreativeCategorySlug | null,
  universe?: MotherCardUniverse | null,
): StudioTune {
  const mapped = LEGACY_PACK_MAP[tune.colorPackId] ?? tune.colorPackId;
  const textScale = Math.min(1.18, Math.max(0.88, tune.textScale));
  const metaScale = Math.min(1.12, Math.max(0.88, tune.metaScale));

  let colorPackId: StudioColorPackId = mapped;
  if (mapped !== 'original' && !ambianceById(mapped)) {
    colorPackId = 'original';
  }

  if (categorySlug && colorPackId !== 'original') {
    const familyId = subcategoryGroupForCategory(categorySlug, universe);
    if (!isAmbianceInFamily(colorPackId, familyId)) {
      colorPackId = 'original';
    }
  }

  return { ...tune, colorPackId, textScale, metaScale };
}

export function studioTuneLabel(tune: StudioTune): string {
  return getColorPackMeta(tune.colorPackId).label;
}

/** @deprecated — liste plate ; préférer studioPacksForCategory */
export const STUDIO_COLOR_PACKS: StudioColorPackMeta[] = [ORIGINAL_PACK];
