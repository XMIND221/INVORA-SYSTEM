import type { CreativeCategorySlug } from '@/lib/creative-categories';

export type VariantPreset = {
  index: number;
  name: string;
  label: string;
  palette: { primary: string; accent: string; text: string };
};

/** 5 variantes par catégorie — aligné migration 033 creative_templates */
export const VARIANT_PRESETS: Record<CreativeCategorySlug, VariantPreset[]> = {
  mariage: [
    { index: 1, name: 'prestige_noir_or', label: 'Prestige Gold', palette: { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' } },
    { index: 2, name: 'royal_africain', label: 'Royal African', palette: { primary: '#1A1028', accent: '#E11D48', text: '#FFFFFF' } },
    { index: 3, name: 'minimal_moderne', label: 'Modern White', palette: { primary: '#F8F6F0', accent: '#C9A962', text: '#1A1A1A' } },
    { index: 4, name: 'luxe_premium', label: 'Luxury Black', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
    { index: 5, name: 'elegance_blanche', label: 'Crystal', palette: { primary: '#0F172A', accent: '#38BDF8', text: '#F8FAFC' } },
  ],
  bapteme: [
    { index: 1, name: 'ciel_ange', label: 'Ciel Ange', palette: { primary: '#E8F4FC', accent: '#4A90D9', text: '#1A2B3C' } },
    { index: 2, name: 'douceur_pastel', label: 'Douceur Pastel', palette: { primary: '#FDF2F8', accent: '#EC4899', text: '#831843' } },
    { index: 3, name: 'tradition_famille', label: 'Tradition Famille', palette: { primary: '#FFFBEB', accent: '#D97706', text: '#78350F' } },
    { index: 4, name: 'moderne_joyeux', label: 'Moderne Joyeux', palette: { primary: '#F0FDF4', accent: '#16A34A', text: '#14532D' } },
    { index: 5, name: 'luxe_serenite', label: 'Luxe Sérénité', palette: { primary: '#F8FAFC', accent: '#64748B', text: '#0F172A' } },
  ],
  anniversaire: [
    { index: 1, name: 'festif_neon', label: 'Festif Néon', palette: { primary: '#1A1028', accent: '#FF6B9D', text: '#FFFFFF' } },
    { index: 2, name: 'elegant_or', label: 'Élégant Or', palette: { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' } },
    { index: 3, name: 'pop_color', label: 'Pop Color', palette: { primary: '#1E1B4B', accent: '#A855F7', text: '#F5F3FF' } },
    { index: 4, name: 'minimal_chic', label: 'Minimal Chic', palette: { primary: '#FAFAFA', accent: '#171717', text: '#171717' } },
    { index: 5, name: 'vip_exclusive', label: 'VIP Exclusive', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  conference: [
    { index: 1, name: 'corporate_blue', label: 'Corporate Blue', palette: { primary: '#0F172A', accent: '#3B82F6', text: '#F1F5F9' } },
    { index: 2, name: 'tech_modern', label: 'Tech Moderne', palette: { primary: '#18181B', accent: '#22D3EE', text: '#FAFAFA' } },
    { index: 3, name: 'executive_noir', label: 'Executive Noir', palette: { primary: '#0A0A0A', accent: '#FAFAFA', text: '#FAFAFA' } },
    { index: 4, name: 'innovation_vert', label: 'Innovation Vert', palette: { primary: '#052E16', accent: '#22C55E', text: '#F0FDF4' } },
    { index: 5, name: 'summit_premium', label: 'Summit Premium', palette: { primary: '#1E293B', accent: '#0EA5E9', text: '#F8FAFC' } },
  ],
  formation: [
    { index: 1, name: 'academique', label: 'Académique', palette: { primary: '#F0FDF4', accent: '#16A34A', text: '#14532D' } },
    { index: 2, name: 'workshop_dynamique', label: 'Workshop Dynamique', palette: { primary: '#FFF7ED', accent: '#EA580C', text: '#7C2D12' } },
    { index: 3, name: 'pro_certif', label: 'Pro Certif', palette: { primary: '#0F172A', accent: '#3B82F6', text: '#F1F5F9' } },
    { index: 4, name: 'digital_learning', label: 'Digital Learning', palette: { primary: '#1E1B4B', accent: '#818CF8', text: '#EEF2FF' } },
    { index: 5, name: 'expert_premium', label: 'Expert Premium', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  concert: [
    { index: 1, name: 'scene_live', label: 'Scène Live', palette: { primary: '#0A0A0A', accent: '#E11D48', text: '#FAFAFA' } },
    { index: 2, name: 'underground', label: 'Underground', palette: { primary: '#18181B', accent: '#A855F7', text: '#FAFAFA' } },
    { index: 3, name: 'festival_vibes', label: 'Festival Vibes', palette: { primary: '#1E1B4B', accent: '#F59E0B', text: '#FFFBEB' } },
    { index: 4, name: 'acoustique_intime', label: 'Acoustique Intime', palette: { primary: '#1C1917', accent: '#FB7185', text: '#FAFAF9' } },
    { index: 5, name: 'arena_premium', label: 'Arena Premium', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  festival: [
    { index: 1, name: 'multicolor', label: 'Multicolor', palette: { primary: '#1E1B4B', accent: '#A855F7', text: '#F5F3FF' } },
    { index: 2, name: 'tropical', label: 'Tropical', palette: { primary: '#052E16', accent: '#22C55E', text: '#F0FDF4' } },
    { index: 3, name: 'afrobeat', label: 'Afrobeat', palette: { primary: '#1A1028', accent: '#F59E0B', text: '#FFFBEB' } },
    { index: 4, name: 'nocturne', label: 'Nocturne', palette: { primary: '#0A0A0A', accent: '#E11D48', text: '#FAFAFA' } },
    { index: 5, name: 'prestige_vip', label: 'Prestige VIP', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  networking: [
    { index: 1, name: 'business_connect', label: 'Business Connect', palette: { primary: '#18181B', accent: '#F59E0B', text: '#FAFAFA' } },
    { index: 2, name: 'startup_hub', label: 'Startup Hub', palette: { primary: '#0F172A', accent: '#22D3EE', text: '#F1F5F9' } },
    { index: 3, name: 'executive_club', label: 'Executive Club', palette: { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' } },
    { index: 4, name: 'afrique_rising', label: 'Afrique Rising', palette: { primary: '#1A1028', accent: '#22C55E', text: '#F0FDF4' } },
    { index: 5, name: 'elite_network', label: 'Élite Network', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  gala: [
    { index: 1, name: 'black_tie', label: 'Black Tie', palette: { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' } },
    { index: 2, name: 'red_carpet', label: 'Red Carpet', palette: { primary: '#1A1028', accent: '#E11D48', text: '#FFFFFF' } },
    { index: 3, name: 'charity_elegance', label: 'Charity Élégance', palette: { primary: '#F8F6F0', accent: '#C9A962', text: '#1A1A1A' } },
    { index: 4, name: 'african_royalty', label: 'African Royalty', palette: { primary: '#1A1028', accent: '#F59E0B', text: '#FFFBEB' } },
    { index: 5, name: 'diamond_night', label: 'Diamond Night', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  entreprise: [
    { index: 1, name: 'corporate_standard', label: 'Corporate Standard', palette: { primary: '#1E293B', accent: '#0EA5E9', text: '#F8FAFC' } },
    { index: 2, name: 'brand_identity', label: 'Brand Identity', palette: { primary: '#0F172A', accent: '#3B82F6', text: '#F1F5F9' } },
    { index: 3, name: 'annual_meeting', label: 'Annual Meeting', palette: { primary: '#18181B', accent: '#FAFAFA', text: '#FAFAFA' } },
    { index: 4, name: 'innovation_day', label: 'Innovation Day', palette: { primary: '#052E16', accent: '#22C55E', text: '#F0FDF4' } },
    { index: 5, name: 'executive_summit', label: 'Executive Summit', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  exposition: [
    { index: 1, name: 'galerie_blanche', label: 'Galerie Blanche', palette: { primary: '#FAFAFA', accent: '#6366F1', text: '#171717' } },
    { index: 2, name: 'vernissage_noir', label: 'Vernissage Noir', palette: { primary: '#0A0A0A', accent: '#FAFAFA', text: '#FAFAFA' } },
    { index: 3, name: 'art_contemporain', label: 'Art Contemporain', palette: { primary: '#1E1B4B', accent: '#A855F7', text: '#F5F3FF' } },
    { index: 4, name: 'heritage_culture', label: 'Heritage Culture', palette: { primary: '#FFFBEB', accent: '#D97706', text: '#78350F' } },
    { index: 5, name: 'curator_premium', label: 'Curator Premium', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  sport: [
    { index: 1, name: 'stadium_energy', label: 'Stadium Energy', palette: { primary: '#052E16', accent: '#22C55E', text: '#F0FDF4' } },
    { index: 2, name: 'champion_gold', label: 'Champion Or', palette: { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' } },
    { index: 3, name: 'team_spirit', label: 'Team Spirit', palette: { primary: '#0F172A', accent: '#3B82F6', text: '#F1F5F9' } },
    { index: 4, name: 'urban_sport', label: 'Urban Sport', palette: { primary: '#18181B', accent: '#F59E0B', text: '#FAFAFA' } },
    { index: 5, name: 'elite_competition', label: 'Elite Competition', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  soiree_privee: [
    { index: 1, name: 'intime_chic', label: 'Intime Chic', palette: { primary: '#1C1917', accent: '#FB7185', text: '#FAFAF9' } },
    { index: 2, name: 'cocktail_luxe', label: 'Cocktail Luxe', palette: { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' } },
    { index: 3, name: 'rooftop_night', label: 'Rooftop Night', palette: { primary: '#0A0A0A', accent: '#E11D48', text: '#FAFAFA' } },
    { index: 4, name: 'secret_garden', label: 'Secret Garden', palette: { primary: '#052E16', accent: '#22C55E', text: '#F0FDF4' } },
    { index: 5, name: 'exclusive_club', label: 'Exclusive Club', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
  ],
  experience_vip: [
    { index: 1, name: 'platinum', label: 'Platinum', palette: { primary: '#09090B', accent: '#EAB308', text: '#FAFAFA' } },
    { index: 2, name: 'gold_signature', label: 'Gold Signature', palette: { primary: '#0C0A09', accent: '#D4AF37', text: '#FAFAF9' } },
    { index: 3, name: 'diamond_access', label: 'Diamond Access', palette: { primary: '#1A1028', accent: '#818CF8', text: '#EEF2FF' } },
    { index: 4, name: 'royal_africa', label: 'Royal Africa', palette: { primary: '#1A1028', accent: '#F59E0B', text: '#FFFBEB' } },
    { index: 5, name: 'ultra_exclusive', label: 'Ultra Exclusive', palette: { primary: '#0A0A0A', accent: '#FAFAFA', text: '#FAFAFA' } },
  ],
};

/** Héritage visuel creative engine — nouvelles sous-catégories → template existant */
const VARIANT_TEMPLATE: Partial<Record<CreativeCategorySlug, CreativeCategorySlug>> = {
  fiancailles: 'mariage',
  reunion_familiale: 'anniversaire',
  funerailles: 'bapteme',
  ceremonie_religieuse: 'bapteme',
  gala_prive: 'gala',
  diner_prive: 'soiree_privee',
  cocktail_prive: 'soiree_privee',
  reunion_privee: 'soiree_privee',
  assemblee_associative: 'conference',
  seminaire: 'formation',
  rencontre_vip: 'experience_vip',
  lancement_prive: 'entreprise',
  entreprise_prive: 'entreprise',
  lancement: 'entreprise',
  spectacle: 'concert',
  match: 'sport',
  tournoi: 'sport',
  salon_professionnel: 'exposition',
  foire: 'exposition',
  masterclass: 'formation',
  atelier: 'formation',
  showcase: 'concert',
  projection: 'exposition',
  soiree_payante: 'soiree_privee',
  evenement_culturel: 'festival',
};

export function variantsForCategory(slug: CreativeCategorySlug): VariantPreset[] {
  const template = VARIANT_TEMPLATE[slug] ?? slug;
  return VARIANT_PRESETS[template as keyof typeof VARIANT_PRESETS] ?? VARIANT_PRESETS.experience_vip;
}
