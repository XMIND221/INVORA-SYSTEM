import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import { hashPersonalizationSeed, personalizationCacheKey } from '@/lib/style-kits/category-template';
import type { CreativeLineId } from '@/lib/signature-studio/lines';
import {
  SIGNATURE_MASTER_MAP,
  SIGNATURE_MASTERS,
  type SignatureMasterId,
} from '@/lib/signature-studio/masters';

/** Top 3 lignes par sous-catégorie — Inviter */
const INVITER_LINE_PRIORITY: Partial<Record<CreativeCategorySlug, [CreativeLineId, CreativeLineId, CreativeLineId]>> = {
  mariage: ['romance', 'afro_heritage', 'bohemian_warm'],
  bapteme: ['romance', 'festive_pop', 'bohemian_warm'],
  fiancailles: ['romance', 'afro_heritage', 'bohemian_warm'],
  anniversaire: ['festive_pop', 'romance', 'bohemian_warm'],
  reunion_familiale: ['bohemian_warm', 'festive_pop', 'romance'],
  funerailles: ['sacred_reverence', 'minimal_zen', 'afro_heritage'],
  ceremonie_religieuse: ['sacred_reverence', 'royal_court', 'afro_heritage'],
  gala_prive: ['noir_luxe', 'royal_court', 'romance'],
  diner_prive: ['romance', 'noir_luxe', 'bohemian_warm'],
  cocktail_prive: ['romance', 'bohemian_warm', 'noir_luxe'],
  reunion_privee: ['minimal_zen', 'bohemian_warm', 'corporate_clarity'],
  assemblee_associative: ['sacred_reverence', 'corporate_clarity', 'minimal_zen'],
  rencontre_vip: ['noir_luxe', 'royal_court', 'glass_future'],
  lancement_prive: ['glass_future', 'noir_luxe', 'editorial'],
  entreprise_prive: ['corporate_clarity', 'minimal_zen', 'noir_luxe'],
  conference: ['corporate_clarity', 'minimal_zen', 'editorial'],
  seminaire: ['minimal_zen', 'corporate_clarity', 'bohemian_warm'],
  formation: ['minimal_zen', 'corporate_clarity', 'editorial'],
  networking: ['corporate_clarity', 'noir_luxe', 'glass_future'],
  gala: ['noir_luxe', 'royal_court', 'romance'],
  lancement: ['glass_future', 'editorial', 'noir_luxe'],
  entreprise: ['corporate_clarity', 'minimal_zen', 'editorial'],
  exposition: ['editorial', 'afro_heritage', 'minimal_zen'],
  soiree_privee: ['noir_luxe', 'romance', 'urban_pulse'],
  experience_vip: ['noir_luxe', 'royal_court', 'glass_future'],
};

/** Top 3 lignes — Vendre */
const VENDRE_LINE_PRIORITY: Partial<Record<CreativeCategorySlug, [CreativeLineId, CreativeLineId, CreativeLineId]>> = {
  concert: ['urban_pulse', 'street_culture', 'afro_futurism'],
  festival: ['urban_pulse', 'afro_futurism', 'festive_pop'],
  spectacle: ['editorial', 'noir_luxe', 'urban_pulse'],
  match: ['sport_arena', 'urban_pulse', 'festive_pop'],
  tournoi: ['sport_arena', 'urban_pulse', 'corporate_clarity'],
  exposition: ['editorial', 'minimal_zen', 'glass_future'],
  salon_professionnel: ['corporate_clarity', 'glass_future', 'editorial'],
  foire: ['festive_pop', 'urban_pulse', 'afro_heritage'],
  conference: ['corporate_clarity', 'glass_future', 'editorial'],
  seminaire: ['corporate_clarity', 'minimal_zen', 'editorial'],
  formation: ['minimal_zen', 'corporate_clarity', 'editorial'],
  masterclass: ['editorial', 'noir_luxe', 'minimal_zen'],
  atelier: ['bohemian_warm', 'minimal_zen', 'editorial'],
  networking: ['corporate_clarity', 'noir_luxe', 'glass_future'],
  showcase: ['street_culture', 'urban_pulse', 'afro_futurism'],
  projection: ['glass_future', 'editorial', 'noir_luxe'],
  soiree_payante: ['urban_pulse', 'noir_luxe', 'street_culture'],
  evenement_culturel: ['afro_heritage', 'festive_pop', 'afro_futurism'],
  sport: ['sport_arena', 'urban_pulse', 'festive_pop'],
  gala: ['noir_luxe', 'royal_court', 'editorial'],
  lancement: ['glass_future', 'editorial', 'urban_pulse'],
  entreprise: ['corporate_clarity', 'glass_future', 'noir_luxe'],
};

const FORBIDDEN_LINES: Partial<Record<CreativeCategorySlug, CreativeLineId[]>> = {
  funerailles: ['festive_pop', 'urban_pulse', 'street_culture', 'sport_arena', 'afro_futurism'],
  ceremonie_religieuse: ['street_culture', 'urban_pulse', 'festive_pop'],
  mariage: ['urban_pulse', 'street_culture', 'sport_arena', 'corporate_clarity'],
  concert: ['sacred_reverence', 'romance', 'bohemian_warm', 'royal_court'],
  festival: ['sacred_reverence', 'corporate_clarity', 'minimal_zen'],
  conference: ['festive_pop', 'street_culture', 'sport_arena', 'romance'],
  gala: ['festive_pop', 'street_culture', 'sport_arena', 'corporate_clarity'],
  anniversaire: ['sacred_reverence', 'corporate_clarity'],
  entreprise: ['festive_pop', 'street_culture', 'romance', 'bohemian_warm'],
  networking: ['festive_pop', 'street_culture', 'sport_arena', 'romance'],
};

const WILDCARD_LINE: Partial<Record<CreativeCategorySlug, CreativeLineId>> = {
  mariage: 'royal_court',
  concert: 'street_culture',
  festival: 'afro_futurism',
  conference: 'glass_future',
  gala: 'royal_court',
  anniversaire: 'festive_pop',
  entreprise: 'glass_future',
  networking: 'noir_luxe',
};

function defaultLines(universe?: MotherCardUniverse): [CreativeLineId, CreativeLineId, CreativeLineId] {
  return universe === 'vendre'
    ? ['urban_pulse', 'corporate_clarity', 'editorial']
    : ['romance', 'corporate_clarity', 'noir_luxe'];
}

export function topLinesForSlug(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): [CreativeLineId, CreativeLineId, CreativeLineId] {
  const map = universe === 'vendre' ? VENDRE_LINE_PRIORITY : INVITER_LINE_PRIORITY;
  return map[slug] ?? defaultLines(universe);
}

function pickFromLine(
  lineId: CreativeLineId,
  count: number,
  used: Set<string>,
  usedSlots: Set<number>,
): SignatureMasterId[] {
  const pool = SIGNATURE_MASTERS.filter((m) => m.lineId === lineId);
  const picked: SignatureMasterId[] = [];

  for (const m of pool) {
    if (picked.length >= count) break;
    if (used.has(m.id) || usedSlots.has(m.archetypeSlot)) continue;
    used.add(m.id);
    usedSlots.add(m.archetypeSlot);
    picked.push(m.id);
  }
  for (const m of pool) {
    if (picked.length >= count) break;
    if (used.has(m.id)) continue;
    used.add(m.id);
    usedSlots.add(m.archetypeSlot);
    picked.push(m.id);
  }
  return picked;
}

function rotatePack(ids: SignatureMasterId[], offset: number): SignatureMasterId[] {
  if (ids.length === 0) return ids;
  const n = offset % ids.length;
  return [...ids.slice(n), ...ids.slice(0, n)];
}

export function resolveSignaturePack(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): SignatureMasterId[] {
  const [l1, l2, l3] = topLinesForSlug(slug, universe);
  const forbidden = new Set(FORBIDDEN_LINES[slug] ?? []);
  const used = new Set<string>();
  const usedSlots = new Set<number>();

  const pack: SignatureMasterId[] = [
    ...pickFromLine(l1, 4, used, usedSlots).filter((id) => !forbidden.has(SIGNATURE_MASTER_MAP[id]!.lineId)),
    ...pickFromLine(l2, 3, used, usedSlots).filter((id) => !forbidden.has(SIGNATURE_MASTER_MAP[id]!.lineId)),
    ...pickFromLine(l3, 2, used, usedSlots).filter((id) => !forbidden.has(SIGNATURE_MASTER_MAP[id]!.lineId)),
  ];

  const wildcardLine =
    WILDCARD_LINE[slug] ?? (universe === 'vendre' ? 'festive_pop' : 'afro_heritage');
  if (!forbidden.has(wildcardLine)) {
    pack.push(...pickFromLine(wildcardLine, 1, used, usedSlots));
  }

  while (pack.length < 10) {
    const next = SIGNATURE_MASTERS.find(
      (m) => !used.has(m.id) && !forbidden.has(m.lineId) && !usedSlots.has(m.archetypeSlot),
    );
    const fallback = SIGNATURE_MASTERS.find((m) => !used.has(m.id) && !forbidden.has(m.lineId));
    const chosen = next ?? fallback;
    if (!chosen) break;
    used.add(chosen.id);
    usedSlots.add(chosen.archetypeSlot);
    pack.push(chosen.id);
  }

  const seed = hashPersonalizationSeed(personalizationCacheKey(slug, universe));
  return rotatePack(pack.slice(0, 10), seed % 10);
}

export function defaultLineForSlug(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
): CreativeLineId {
  return topLinesForSlug(slug, universe)[0];
}

export function signaturePackCacheKey(slug: CreativeCategorySlug, universe?: MotherCardUniverse): string {
  return personalizationCacheKey(slug, universe);
}
