/** 5 familles UI → 15 lignes créatives INVORA Signature Studio */

export type CreativeFamilyId = 'emotion' | 'prestige' | 'culture' | 'scene' | 'pro';

export type CreativeLineId =
  | 'romance'
  | 'bohemian_warm'
  | 'sacred_reverence'
  | 'noir_luxe'
  | 'royal_court'
  | 'editorial'
  | 'afro_heritage'
  | 'afro_futurism'
  | 'festive_pop'
  | 'urban_pulse'
  | 'street_culture'
  | 'sport_arena'
  | 'corporate_clarity'
  | 'minimal_zen'
  | 'glass_future';

export type CreativeFamily = {
  id: CreativeFamilyId;
  label: string;
  tagline: string;
  accent: string;
  lineIds: CreativeLineId[];
};

export type CreativeLine = {
  id: CreativeLineId;
  familyId: CreativeFamilyId;
  label: string;
  tagline: string;
  accent: string;
};

export const CREATIVE_LINES: Record<CreativeLineId, CreativeLine> = {
  romance: { id: 'romance', familyId: 'emotion', label: 'Romance', tagline: 'Amour, douceur, émotion', accent: '#FB7185' },
  bohemian_warm: { id: 'bohemian_warm', familyId: 'emotion', label: 'Bohème', tagline: 'Nature, chaleur, artisanal', accent: '#D97706' },
  sacred_reverence: { id: 'sacred_reverence', familyId: 'emotion', label: 'Sacré', tagline: 'Recueillement, dignité', accent: '#94A3B8' },
  noir_luxe: { id: 'noir_luxe', familyId: 'prestige', label: 'Noir Luxe', tagline: 'Prestige absolu, silence', accent: '#D4AF37' },
  royal_court: { id: 'royal_court', familyId: 'prestige', label: 'Cour Royale', tagline: 'Majesté, protocole', accent: '#EAB308' },
  editorial: { id: 'editorial', familyId: 'prestige', label: 'Éditorial', tagline: 'Magazine, asymétrie chic', accent: '#6366F1' },
  afro_heritage: { id: 'afro_heritage', familyId: 'culture', label: 'Afro Heritage', tagline: 'Racines, kente, fierté', accent: '#F59E0B' },
  afro_futurism: { id: 'afro_futurism', familyId: 'culture', label: 'Afro Futur', tagline: 'Afrique demain, néon', accent: '#22C55E' },
  festive_pop: { id: 'festive_pop', familyId: 'culture', label: 'Festif Pop', tagline: 'Joie, couleur, fête', accent: '#A855F7' },
  urban_pulse: { id: 'urban_pulse', familyId: 'scene', label: 'Urban Pulse', tagline: 'Néon, nuit, énergie', accent: '#E11D48' },
  street_culture: { id: 'street_culture', familyId: 'scene', label: 'Street', tagline: 'Affiche murale, underground', accent: '#F97316' },
  sport_arena: { id: 'sport_arena', familyId: 'scene', label: 'Sport Arena', tagline: 'Stade, adrénaline', accent: '#22C55E' },
  corporate_clarity: { id: 'corporate_clarity', familyId: 'pro', label: 'Corporate', tagline: 'Crédibilité, clarté', accent: '#3B82F6' },
  minimal_zen: { id: 'minimal_zen', familyId: 'pro', label: 'Minimal Zen', tagline: 'Moins c\'est plus', accent: '#64748B' },
  glass_future: { id: 'glass_future', familyId: 'pro', label: 'Glass Future', tagline: 'Tech, transparence', accent: '#38BDF8' },
};

export const CREATIVE_FAMILIES: CreativeFamily[] = [
  {
    id: 'emotion',
    label: 'Émotion',
    tagline: 'Cœur & cérémonie',
    accent: '#FB7185',
    lineIds: ['romance', 'bohemian_warm', 'sacred_reverence'],
  },
  {
    id: 'prestige',
    label: 'Prestige',
    tagline: 'Luxe & grandeur',
    accent: '#D4AF37',
    lineIds: ['noir_luxe', 'royal_court', 'editorial'],
  },
  {
    id: 'culture',
    label: 'Culture',
    tagline: 'Identité & fête',
    accent: '#F59E0B',
    lineIds: ['afro_heritage', 'afro_futurism', 'festive_pop'],
  },
  {
    id: 'scene',
    label: 'Scène',
    tagline: 'Live & impact',
    accent: '#E11D48',
    lineIds: ['urban_pulse', 'street_culture', 'sport_arena'],
  },
  {
    id: 'pro',
    label: 'Pro',
    tagline: 'Business & demain',
    accent: '#3B82F6',
    lineIds: ['corporate_clarity', 'minimal_zen', 'glass_future'],
  },
];

export function lineById(id: CreativeLineId): CreativeLine {
  return CREATIVE_LINES[id];
}

export function familyForLine(lineId: CreativeLineId): CreativeFamily {
  const line = CREATIVE_LINES[lineId];
  return CREATIVE_FAMILIES.find((f) => f.id === line.familyId)!;
}

export function linesForFamily(familyId: CreativeFamilyId): CreativeLine[] {
  const family = CREATIVE_FAMILIES.find((f) => f.id === familyId)!;
  return family.lineIds.map((id) => CREATIVE_LINES[id]);
}
