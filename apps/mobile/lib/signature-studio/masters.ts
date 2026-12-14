import type { StyleKitDefinition, StyleMood } from '@/lib/style-kits/types';
import { STYLE_ARCHETYPES, surfacePalette } from '@/lib/style-kits/catalog/archetypes';
import type { CreativeLineId } from '@/lib/signature-studio/lines';

export type SignatureMasterId = string;

export type SignatureMasterMeta = {
  id: SignatureMasterId;
  lineId: CreativeLineId;
  name: string;
  label: string;
  brief: string;
  mood: StyleMood[];
  archetypeSlot: number;
  palette: StyleKitDefinition['palette'];
  tags: string[];
};

/** Palettes premium — 50 teintes distinctes */
const MASTER_PALETTES: [string, string, string][] = [
  ['#0C0A09', '#9D88E6', '#FAFAF9'],
  ['#F8F6F0', '#8A79B2', '#1A1A1A'],
  ['#FAFAFA', '#171717', '#171717'],
  ['#1A1028', '#E11D48', '#FFFFFF'],
  ['#09090B', '#EAB308', '#FAFAFA'],
  ['#1E1B4B', '#F59E0B', '#FFFBEB'],
  ['#0F172A', '#38BDF8', '#F8FAFC'],
  ['#052E16', '#22C55E', '#F0FDF4'],
  ['#18181B', '#A855F7', '#FAFAFA'],
  ['#1C1917', '#FB7185', '#FAFAF9'],
  ['#FFFBEB', '#D97706', '#78350F'],
  ['#0A0A0A', '#FAFAFA', '#FAFAFA'],
  ['#1E293B', '#0EA5E9', '#F8FAFC'],
  ['#FDF2F8', '#EC4899', '#831843'],
  ['#E8F4FC', '#4A90D9', '#1A2B3C'],
  ['#0F172A', '#3B82F6', '#F1F5F9'],
  ['#052E16', '#16A34A', '#14532D'],
  ['#FFF7ED', '#EA580C', '#7C2D12'],
  ['#1A1028', '#818CF8', '#EEF2FF'],
  ['#0A0A0A', '#E11D48', '#FAFAFA'],
  ['#18181B', '#22D3EE', '#FAFAFA'],
  ['#1A1028', '#F59E0B', '#FFFBEB'],
  ['#0C0A09', '#94A3B8', '#F8FAFC'],
  ['#F0FDF4', '#15803D', '#14532D'],
  ['#1E1B4B', '#818CF8', '#EEF2FF'],
  ['#292524', '#78716C', '#FAFAF9'],
  ['#134E4A', '#14B8A6', '#F0FDFA'],
  ['#431407', '#FB923C', '#FFF7ED'],
  ['#172554', '#6366F1', '#EEF2FF'],
  ['#3F0612', '#BE123C', '#FFF1F2'],
  ['#042F2E', '#2DD4BF', '#F0FDFA'],
  ['#422006', '#CA8A04', '#FEFCE8'],
  ['#1E1B4B', '#C084FC', '#FAF5FF'],
  ['#0C4A6E', '#0EA5E9', '#F0F9FF'],
  ['#365314', '#84CC16', '#F7FEE7'],
  ['#4C0519', '#F43F5E', '#FFF1F2'],
  ['#134E4A', '#059669', '#ECFDF5'],
  ['#312E81', '#818CF8', '#EEF2FF'],
  ['#713F12', '#EAB308', '#FEFCE8'],
  ['#1F2937', '#6B7280', '#F9FAFB'],
  ['#14532D', '#4ADE80', '#F0FDF4'],
  ['#581C87', '#D946EF', '#FAF5FF'],
  ['#7F1D1D', '#EF4444', '#FEF2F2'],
  ['#164E63', '#06B6D4', '#ECFEFF'],
  ['#44403C', '#A8A29E', '#FAFAF9'],
  ['#831843', '#F472B6', '#FDF2F8'],
  ['#1E3A8A', '#60A5FA', '#EFF6FF'],
  ['#365314', '#A3E635', '#F7FEE7'],
  ['#701A75', '#E879F9', '#FAF5FF'],
  ['#0F172A', '#F97316', '#FFF7ED'],
];

const MASTER_SPECS: Omit<SignatureMasterMeta, 'palette' | 'archetypeSlot'>[] = [
  { id: 'romance_garden_vows', lineId: 'romance', name: 'garden_vows', label: 'Garden Vows', brief: 'Floral doux, script romantique, lumière jardin.', mood: ['intimate', 'elegant'], tags: ['floral', 'script', 'garden'] },
  { id: 'romance_silk_letter', lineId: 'romance', name: 'silk_letter', label: 'Silk Letter', brief: 'Lettre de soie, rose poudré, élégance intime.', mood: ['elegant', 'intimate'], tags: ['silk', 'gold', 'letter'] },
  { id: 'romance_rose_atelier', lineId: 'romance', name: 'rose_atelier', label: 'Rose Atelier', brief: 'Atelier rose, émotion artisanale.', mood: ['intimate'], tags: ['rose', 'atelier'] },
  { id: 'romance_ivory_script', lineId: 'romance', name: 'ivory_script', label: 'Ivory Script', brief: 'Ivoire pur, calligraphie délicate.', mood: ['elegant'], tags: ['ivory', 'script'] },
  { id: 'afro_royal_kente', lineId: 'afro_heritage', name: 'royal_kente', label: 'Royal Kente', brief: 'Kente majestueux, pourpre chaud, fierté.', mood: ['cultural', 'elegant'], tags: ['kente', 'royal'] },
  { id: 'afro_ankara_glow', lineId: 'afro_heritage', name: 'ankara_glow', label: 'Ankara Glow', brief: 'Wax vibrant, célébration culturelle.', mood: ['cultural', 'festive'], tags: ['ankara', 'wax'] },
  { id: 'afro_adinkra_court', lineId: 'afro_heritage', name: 'adinkra_court', label: 'Adinkra Court', brief: 'Symboles adinkra, sagesse ancestrale.', mood: ['cultural'], tags: ['adinkra', 'heritage'] },
  { id: 'afro_sahel_gold', lineId: 'afro_heritage', name: 'sahel_gold', label: 'Sahel Pourpre', brief: 'Pourpre du Sahel, chaleur solaire.', mood: ['cultural', 'elegant'], tags: ['sahel', 'gold'] },
  { id: 'urban_neon_block', lineId: 'urban_pulse', name: 'neon_block', label: 'Neon Block', brief: 'Bloc néon, impact nocturne maximal.', mood: ['modern', 'festive'], tags: ['neon', 'block'] },
  { id: 'urban_metro_grid', lineId: 'urban_pulse', name: 'metro_grid', label: 'Metro Grid', brief: 'Grille métro, typographie bold.', mood: ['modern'], tags: ['metro', 'grid'] },
  { id: 'urban_bass_terminal', lineId: 'urban_pulse', name: 'bass_terminal', label: 'Bass Terminal', brief: 'Terminal bass, adrénaline live.', mood: ['festive', 'modern'], tags: ['bass', 'terminal'] },
  { id: 'noir_black_tie', lineId: 'noir_luxe', name: 'black_tie', label: 'Black Tie', brief: 'Smoking, pourpre discret, gala nocturne.', mood: ['elegant'], tags: ['blacktie', 'gold'] },
  { id: 'noir_obsidian', lineId: 'noir_luxe', name: 'obsidian', label: 'Obsidian Gala', brief: 'Obsidienne profonde, luxe silencieux.', mood: ['elegant'], tags: ['obsidian', 'luxe'] },
  { id: 'noir_midnight_foil', lineId: 'noir_luxe', name: 'midnight_foil', label: 'Midnight Foil', brief: 'Foil minuit, reflets premium.', mood: ['elegant', 'modern'], tags: ['foil', 'midnight'] },
  { id: 'corp_trust_blue', lineId: 'corporate_clarity', name: 'trust_blue', label: 'Trust Blue', brief: 'Bleu confiance, crédibilité pro.', mood: ['modern', 'elegant'], tags: ['corporate', 'trust'] },
  { id: 'corp_keynote_grid', lineId: 'corporate_clarity', name: 'keynote_grid', label: 'Keynote Grid', brief: 'Grille keynote, clarté institutionnelle.', mood: ['modern'], tags: ['keynote', 'grid'] },
  { id: 'corp_boardroom', lineId: 'corporate_clarity', name: 'boardroom', label: 'Boardroom Sans', brief: 'Boardroom épuré, autorité calme.', mood: ['elegant', 'modern'], tags: ['boardroom', 'sans'] },
  { id: 'edit_vogue_split', lineId: 'editorial', name: 'vogue_split', label: 'Vogue Split', brief: 'Split éditorial, mode magazine.', mood: ['modern', 'elegant'], tags: ['vogue', 'split'] },
  { id: 'edit_gallery_rule', lineId: 'editorial', name: 'gallery_rule', label: 'Gallery Rule', brief: 'Règle fine, galerie blanche.', mood: ['modern'], tags: ['gallery', 'rule'] },
  { id: 'edit_press_reveal', lineId: 'editorial', name: 'press_reveal', label: 'Press Reveal', brief: 'Reveal presse, asymétrie chic.', mood: ['elegant', 'modern'], tags: ['press', 'reveal'] },
  { id: 'fest_confetti', lineId: 'festive_pop', name: 'confetti_burst', label: 'Confetti Burst', brief: 'Confettis, joie explosive.', mood: ['festive'], tags: ['confetti', 'pop'] },
  { id: 'fest_milestone', lineId: 'festive_pop', name: 'milestone_joy', label: 'Milestone Joy', brief: 'Milestone coloré, fête partagée.', mood: ['festive', 'intimate'], tags: ['milestone', 'joy'] },
  { id: 'fest_color_block', lineId: 'festive_pop', name: 'color_block', label: 'Color Block', brief: 'Blocs colorés, énergie pop.', mood: ['festive', 'modern'], tags: ['color', 'block'] },
  { id: 'sacred_hommage', lineId: 'sacred_reverence', name: 'gentle_hommage', label: 'Gentle Hommage', brief: 'Hommage doux, recueillement.', mood: ['intimate', 'elegant'], tags: ['hommage', 'peace'] },
  { id: 'sacred_candle', lineId: 'sacred_reverence', name: 'candle_light', label: 'Candle Light', brief: 'Bougie, silence, mémoire.', mood: ['intimate'], tags: ['candle', 'light'] },
  { id: 'sacred_peace_serif', lineId: 'sacred_reverence', name: 'peace_serif', label: 'Peace Serif', brief: 'Serif apaisant, dignité.', mood: ['elegant', 'intimate'], tags: ['peace', 'serif'] },
  { id: 'sport_stadium_roar', lineId: 'sport_arena', name: 'stadium_roar', label: 'Stadium Roar', brief: 'Rugissement stade, pelouse, foule.', mood: ['festive'], tags: ['stadium', 'roar'] },
  { id: 'sport_match_day', lineId: 'sport_arena', name: 'match_day', label: 'Match Day', brief: 'Jour de match, adrénaline pure.', mood: ['festive', 'modern'], tags: ['match', 'day'] },
  { id: 'sport_victory_strip', lineId: 'sport_arena', name: 'victory_strip', label: 'Victory Strip', brief: 'Bande victoire, podium pourpre.', mood: ['festive', 'elegant'], tags: ['victory', 'strip'] },
  { id: 'glass_prism_launch', lineId: 'glass_future', name: 'prism_launch', label: 'Prism Launch', brief: 'Lancement prisme, tech lumineux.', mood: ['modern'], tags: ['prism', 'launch'] },
  { id: 'glass_holo_pass', lineId: 'glass_future', name: 'holo_pass', label: 'Hologram Pass', brief: 'Pass holographique, demain.', mood: ['modern', 'elegant'], tags: ['holo', 'pass'] },
  { id: 'glass_tech_mesh', lineId: 'glass_future', name: 'tech_mesh', label: 'Tech Mesh', brief: 'Mesh tech, transparence futuriste.', mood: ['modern'], tags: ['mesh', 'tech'] },
  { id: 'bohem_sunset_polaroid', lineId: 'bohemian_warm', name: 'sunset_polaroid', label: 'Sunset Polaroid', brief: 'Polaroid sunset, chaleur artisanale.', mood: ['intimate'], tags: ['polaroid', 'sunset'] },
  { id: 'bohem_earth_gathering', lineId: 'bohemian_warm', name: 'earth_gathering', label: 'Earth Gathering', brief: 'Terre et beige, rassemblement nature.', mood: ['intimate', 'cultural'], tags: ['earth', 'warm'] },
  { id: 'bohem_craft_table', lineId: 'bohemian_warm', name: 'craft_table', label: 'Craft Table', brief: 'Table craft, textures organiques.', mood: ['intimate'], tags: ['craft', 'table'] },
  { id: 'royal_imperial_laurel', lineId: 'royal_court', name: 'imperial_laurel', label: 'Imperial Laurel', brief: 'Laurier impérial, cour majestueuse.', mood: ['elegant', 'cultural'], tags: ['laurel', 'imperial'] },
  { id: 'royal_crown_ceremony', lineId: 'royal_court', name: 'crown_ceremony', label: 'Crown Ceremony', brief: 'Couronne, cérémonie royale.', mood: ['elegant'], tags: ['crown', 'ceremony'] },
  { id: 'royal_gold_throne', lineId: 'royal_court', name: 'gold_throne', label: 'Trône Pourpre', brief: 'Trône d\'or, protocole prestige.', mood: ['elegant', 'cultural'], tags: ['gold', 'throne'] },
  { id: 'street_wall_poster', lineId: 'street_culture', name: 'wall_poster', label: 'Wall Poster', brief: 'Affiche murale, culture rue.', mood: ['modern', 'festive'], tags: ['wall', 'poster'] },
  { id: 'street_tag_drop', lineId: 'street_culture', name: 'tag_drop', label: 'Tag Drop', brief: 'Tag graffiti, drop exclusif.', mood: ['modern', 'festive'], tags: ['tag', 'drop'] },
  { id: 'street_vinyl_night', lineId: 'street_culture', name: 'vinyl_night', label: 'Vinyl Night', brief: 'Vinyle, nuit underground.', mood: ['modern', 'intimate'], tags: ['vinyl', 'night'] },
  { id: 'zen_pure_focus', lineId: 'minimal_zen', name: 'pure_focus', label: 'Pure Focus', brief: 'Blanc pur, une couleur, focus total.', mood: ['modern', 'intimate'], tags: ['pure', 'focus'] },
  { id: 'zen_single_accent', lineId: 'minimal_zen', name: 'single_accent', label: 'Single Accent', brief: 'Accent unique, respiration visuelle.', mood: ['modern'], tags: ['accent', 'minimal'] },
  { id: 'zen_white_stage', lineId: 'minimal_zen', name: 'white_stage', label: 'White Stage', brief: 'Scène blanche, clarté zen.', mood: ['modern', 'elegant'], tags: ['white', 'stage'] },
  { id: 'afrofut_lagos_neon', lineId: 'afro_futurism', name: 'lagos_neon', label: 'Lagos Neon', brief: 'Lagos néon, luxe contemporain afro.', mood: ['modern', 'cultural'], tags: ['lagos', 'neon'] },
  { id: 'afrofut_future_kente', lineId: 'afro_futurism', name: 'future_kente', label: 'Future Kente', brief: 'Kente futuriste, géométrie lumineuse.', mood: ['modern', 'cultural'], tags: ['future', 'kente'] },
  { id: 'afrofut_solar_crown', lineId: 'afro_futurism', name: 'solar_crown', label: 'Solar Crown', brief: 'Couronne solaire, afro-futurisme.', mood: ['festive', 'cultural'], tags: ['solar', 'crown'] },
];

/** Archétype fixe par master — jamais de modulo, diversité garantie par ligne */
const MASTER_ARCHETYPE_SLOTS: Record<string, number> = {
  romance_garden_vows: 7,
  romance_silk_letter: 1,
  romance_rose_atelier: 13,
  romance_ivory_script: 9,
  afro_royal_kente: 2,
  afro_ankara_glow: 8,
  afro_adinkra_court: 12,
  afro_sahel_gold: 4,
  urban_neon_block: 6,
  urban_metro_grid: 3,
  urban_bass_terminal: 16,
  noir_black_tie: 4,
  noir_obsidian: 10,
  noir_midnight_foil: 5,
  corp_trust_blue: 3,
  corp_keynote_grid: 6,
  corp_boardroom: 18,
  edit_vogue_split: 11,
  edit_gallery_rule: 3,
  edit_press_reveal: 2,
  fest_confetti: 6,
  fest_milestone: 7,
  fest_color_block: 15,
  sacred_hommage: 1,
  sacred_candle: 9,
  sacred_peace_serif: 17,
  sport_stadium_roar: 14,
  sport_match_day: 16,
  sport_victory_strip: 10,
  glass_prism_launch: 5,
  glass_holo_pass: 19,
  glass_tech_mesh: 11,
  bohem_sunset_polaroid: 13,
  bohem_earth_gathering: 7,
  bohem_craft_table: 20,
  royal_imperial_laurel: 1,
  royal_crown_ceremony: 8,
  royal_gold_throne: 2,
  street_wall_poster: 16,
  street_tag_drop: 6,
  street_vinyl_night: 14,
  zen_pure_focus: 18,
  zen_single_accent: 3,
  zen_white_stage: 17,
  afrofut_lagos_neon: 6,
  afrofut_future_kente: 12,
  afrofut_solar_crown: 5,
};

export const SIGNATURE_MASTERS: SignatureMasterMeta[] = MASTER_SPECS.map((spec, i) => ({
  ...spec,
  archetypeSlot: MASTER_ARCHETYPE_SLOTS[spec.id] ?? ((i % STYLE_ARCHETYPES.length) + 1),
  palette: surfacePalette(...MASTER_PALETTES[i]!),
}));

export const SIGNATURE_MASTER_MAP: Record<SignatureMasterId, SignatureMasterMeta> =
  Object.fromEntries(SIGNATURE_MASTERS.map((m) => [m.id, m]));

export function mastersForLine(lineId: CreativeLineId): SignatureMasterMeta[] {
  return SIGNATURE_MASTERS.filter((m) => m.lineId === lineId);
}

export function masterDefinition(
  master: SignatureMasterMeta,
  categorySlug: string,
  index: number,
): StyleKitDefinition {
  const archetype = STYLE_ARCHETYPES[master.archetypeSlot - 1]!;
  return {
    index,
    id: `${categorySlug}_${master.name}`,
    name: master.name,
    label: master.label,
    mood: master.mood,
    brief: master.brief,
    palette: master.palette,
    differentiationTags: [...master.tags, master.lineId.replace(/_/g, '-')],
    ...archetype,
  };
}
