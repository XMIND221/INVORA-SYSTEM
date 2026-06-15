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
  ceremonie_religieuse: U('ceremonie_religieuse', 'Cérémonie religieuse', 'sparkles', '#F59E0B', '#1C1917', 'ceremony', 'creation-soft', 'Foi & communauté', 'floral'),
  gala_prive: U('gala_prive', 'Gala privé', 'diamond', '#EAB308', '#09090B', 'fashion', 'creation-elegant', 'Prestige sur invitation', 'floral'),
  diner_prive: U('diner_prive', 'Dîner privé', 'restaurant', '#78350F', '#FEF3C7', 'fashion', 'creation-elegant', 'Table d\'exception', 'floral'),
  cocktail_prive: U('cocktail_prive', 'Cocktail privé', 'wine', '#FB7185', '#1C1917', 'celebration', 'creation-elegant', 'Réception intimiste', 'neon'),
  conference: U('conference', 'Conférence', 'podium', '#3B82F6', '#0F172A', 'corporate', 'creation-corporate', 'Idées qui comptent', 'grid'),
  seminaire: U('seminaire', 'Séminaire', 'school', '#0D9488', '#134E4A', 'corporate', 'creation-corporate', 'Apprendre ensemble', 'grid'),
  formation: U('formation', 'Formation', 'school', '#16A34A', '#F0FDF4', 'corporate', 'creation-corporate', 'Apprendre autrement', 'grid'),
  networking: U('networking', 'Networking', 'people', '#8B5CF6', '#1E1B4B', 'network', 'creation-corporate', 'Connexions qui comptent', 'nodes'),
  gala: U('gala', 'Gala', 'diamond', '#EAB308', '#09090B', 'fashion', 'creation-elegant', 'Prestige absolu', 'floral'),
  lancement: U('lancement', 'Lancement', 'rocket', '#6366F1', '#312E81', 'corporate', 'creation-corporate', 'Reveal produit', 'grid'),
  entreprise: U('entreprise', 'Entreprise', 'business', '#0EA5E9', '#1E293B', 'corporate', 'creation-corporate', 'Marque en lumière', 'grid'),
  exposition: U('exposition', 'Exposition', 'images', '#64748B', '#F8FAFC', 'fashion', 'creation-soft', 'L\'art prend vie', 'grid'),
  concert: U('concert', 'Concert', 'musical-notes', '#E11D48', '#0A0A0A', 'live', 'creation-energetic', 'La scène est à vous', 'neon'),
  festival: U('festival', 'Festival', 'bonfire', '#F59E0B', '#1E1B4B', 'live', 'creation-energetic', 'Culture en mouvement', 'kente'),
  spectacle: U('spectacle', 'Spectacle', 'film', '#7F1D1D', '#FEF2F2', 'live', 'creation-energetic', 'Rideau levé', 'neon'),
  sport: U('sport', 'Sport', 'football', '#22C55E', '#052E16', 'sport', 'creation-energetic', 'Performance collective', 'stadium'),
  foire: U('foire', 'Foire', 'storefront', '#F59E0B', '#78350F', 'celebration', 'creation-playful', 'Fête communautaire', 'kente'),
  showcase: U('showcase', 'Showcase', 'star', '#E11D48', '#0A0A0A', 'live', 'creation-energetic', 'Talents émergents', 'neon'),
  projection: U('projection', 'Projection', 'videocam', '#18181B', '#FAFAFA', 'live', 'creation-soft', 'Séance cinéma', 'grid'),
  soiree_payante: U('soiree_payante', 'Soirée payante', 'moon', '#FF006E', '#0A0A0A', 'celebration', 'creation-energetic', 'Nuit mémorable', 'neon'),
  evenement_culturel: U('evenement_culturel', 'Événement culturel', 'color-palette', '#DC2626', '#FBBF24', 'celebration', 'creation-playful', 'Culture vivante', 'kente'),
};

export function universeForCategory(slug: CreativeCategorySlug | ''): CategoryUniverse {
  if (!slug) return CATEGORY_UNIVERSES.entreprise;
  return CATEGORY_UNIVERSES[slug] ?? CATEGORY_UNIVERSES.entreprise;
}
