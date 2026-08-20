import type { InvoraIconName } from '@/lib/invora-icon-registry';

/** Catalogue Explorer — lieux / expériences visiteur (contenu évolutif). */
export type VisitorCategoryId =
  | 'musees'
  | 'parcs_animaliers'
  | 'parcs_attractions'
  | 'salles_jeux'
  | 'expositions'
  | 'galeries_art';

export type VisitorCategory = {
  id: VisitorCategoryId;
  title: string;
  subtitle: string;
  icon: InvoraIconName;
};

export const VISITOR_CATEGORIES: VisitorCategory[] = [
  {
    id: 'musees',
    title: 'Musées',
    subtitle: 'Collections & patrimoine',
    icon: 'compass',
  },
  {
    id: 'parcs_animaliers',
    title: 'Parcs animaliers',
    subtitle: 'Nature & réserves',
    icon: 'star',
  },
  {
    id: 'parcs_attractions',
    title: 'Parcs d\'attractions',
    subtitle: 'Loisirs & sensations',
    icon: 'sparkles',
  },
  {
    id: 'salles_jeux',
    title: 'Salles de jeux',
    subtitle: 'Gaming & arcade',
    icon: 'ticket',
  },
  {
    id: 'expositions',
    title: 'Expositions',
    subtitle: 'Temporaires & immersives',
    icon: 'document',
  },
  {
    id: 'galeries_art',
    title: 'Galeries d\'art',
    subtitle: 'Art contemporain',
    icon: 'diamond',
  },
];

export type VisitorDiscoverPlace = {
  id: string;
  categoryId: VisitorCategoryId;
  name: string;
  city: string;
  tagline: string;
  /** Placeholder — pas de paiement réel. */
  fromPriceLabel: string;
};

/** Catalogue découverte — données de démo (remplaçables par Supabase). */
export const VISITOR_DISCOVER_PLACES: VisitorDiscoverPlace[] = [
  {
    id: 'demo-musee-1',
    categoryId: 'musees',
    name: 'Musée des Civilisations',
    city: 'Dakar',
    tagline: 'Parcours premium · Pass journée',
    fromPriceLabel: 'À partir de 5 000 F',
  },
  {
    id: 'demo-parc-1',
    categoryId: 'parcs_animaliers',
    name: 'Réserve Bandia',
    city: 'Thiès',
    tagline: 'Safari & nature',
    fromPriceLabel: 'À partir de 12 000 F',
  },
  {
    id: 'demo-expo-1',
    categoryId: 'expositions',
    name: 'Expo Light Africa',
    city: 'Abidjan',
    tagline: 'Immersion visuelle',
    fromPriceLabel: 'À partir de 7 500 F',
  },
];
