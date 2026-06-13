import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotionPreset } from '@/design/motion-system';

/** Univers visuel par catégorie — layouts, icônes, couleurs, animations */
export type CategoryUniverse = {
  slug: CreativeCategorySlug;
  label: string;
  icon: string;
  accent: string;
  secondary: string;
  layout: 'ceremony' | 'celebration' | 'corporate' | 'live' | 'sport' | 'fashion' | 'network';
  motion: MotionPreset;
  tagline: string;
  ornament: 'floral' | 'kente' | 'neon' | 'grid' | 'stadium' | 'runway' | 'nodes';
};

const U = (
  slug: CreativeCategorySlug,
  label: string,
  icon: string,
  accent: string,
  secondary: string,
  layout: CategoryUniverse['layout'],
  motion: MotionPreset,
  tagline: string,
  ornament: CategoryUniverse['ornament'],
): CategoryUniverse => ({
  slug,
  label,
  icon,
  accent,
  secondary,
  layout,
  motion,
  tagline,
  ornament,
});

export const CATEGORY_UNIVERSES: Record<CreativeCategorySlug, CategoryUniverse> = {
  mariage: U('mariage', 'Mariage', 'heart', '#D4AF37', '#1A1028', 'ceremony', 'creation-elegant', 'Un jour, une signature', 'floral'),
  bapteme: U('bapteme', 'Baptême', 'water', '#4A90D9', '#FDF2F8', 'ceremony', 'creation-soft', 'Moment de grâce', 'floral'),
  anniversaire: U('anniversaire', 'Anniversaire', 'gift', '#FF6B9D', '#1A1028', 'celebration', 'creation-playful', 'Célébrez en grand', 'neon'),
  conference: U('conference', 'Conférence', 'podium', '#3B82F6', '#0F172A', 'corporate', 'creation-corporate', 'Idées qui comptent', 'grid'),
  formation: U('formation', 'Formation', 'school', '#16A34A', '#F0FDF4', 'corporate', 'creation-corporate', 'Apprendre autrement', 'grid'),
  concert: U('concert', 'Concert', 'musical-notes', '#E11D48', '#0A0A0A', 'live', 'creation-energetic', 'La scène est à vous', 'neon'),
  festival: U('festival', 'Festival', 'bonfire', '#F59E0B', '#1E1B4B', 'live', 'creation-energetic', 'Culture en mouvement', 'kente'),
  gala: U('gala', 'Gala', 'diamond', '#EAB308', '#09090B', 'fashion', 'creation-elegant', 'Prestige absolu', 'floral'),
  sport: U('sport', 'Sport', 'football', '#22C55E', '#052E16', 'sport', 'creation-energetic', 'Performance collective', 'stadium'),
  entreprise: U('entreprise', 'Entreprise', 'business', '#0EA5E9', '#1E293B', 'corporate', 'creation-corporate', 'Marque en lumière', 'grid'),
  networking: U('networking', 'Networking', 'people', '#8B5CF6', '#1E1B4B', 'network', 'creation-corporate', 'Connexions qui comptent', 'nodes'),
  exposition: U('exposition', 'Exposition', 'images', '#64748B', '#F8FAFC', 'fashion', 'creation-soft', 'L\'art prend vie', 'grid'),
  experience_vip: U('experience_vip', 'Expérience VIP', 'star', '#D4AF37', '#0C0A09', 'fashion', 'creation-elegant', 'L\'exceptionnel', 'floral'),
  soiree_privee: U('soiree_privee', 'Soirée privée', 'wine', '#FB7185', '#1C1917', 'celebration', 'creation-elegant', 'Intime & chic', 'neon'),
};

const VISUAL_TEMPLATE: Partial<Record<CreativeCategorySlug, CreativeCategorySlug>> = {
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

export function universeForCategory(slug: CreativeCategorySlug | ''): CategoryUniverse {
  if (!slug) return CATEGORY_UNIVERSES.experience_vip;
  const template = VISUAL_TEMPLATE[slug] ?? slug;
  return CATEGORY_UNIVERSES[template as CreativeCategorySlug] ?? CATEGORY_UNIVERSES.experience_vip;
}
