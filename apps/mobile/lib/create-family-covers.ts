import type { ImageSourcePropType } from 'react-native';

/**
 * Couvertures de l'étape 1 de la création (« Type d'événement »), fournies par le fondateur (déc. 2026).
 * Le titre de l'univers est déjà dessiné dans l'image : l'interface ne le répète pas par-dessus.
 */
export type CreateFamilyCover = {
  cover: ImageSourcePropType;
  mini: ImageSourcePropType;
  /** Couleur dominante de l'image, pour la lueur de fond derrière la carte. */
  glow: string;
};

const COVERS: Record<string, CreateFamilyCover> = {
  famille_ceremonies: {
    cover: require('@/assets/create-covers/famille-celebrations.jpg'),
    mini: require('@/assets/create-covers/famille-celebrations-mini.jpg'),
    glow: '#6B1028',
  },
  religion_spiritualite: {
    cover: require('@/assets/create-covers/religion-spiritualite.jpg'),
    mini: require('@/assets/create-covers/religion-spiritualite-mini.jpg'),
    glow: '#0F4A3A',
  },
  business_pro: {
    cover: require('@/assets/create-covers/business-professionnel.jpg'),
    mini: require('@/assets/create-covers/business-professionnel-mini.jpg'),
    glow: '#14254D',
  },
  education_jeunesse: {
    cover: require('@/assets/create-covers/education-jeunesse.jpg'),
    mini: require('@/assets/create-covers/education-jeunesse-mini.jpg'),
    glow: '#1B3F8F',
  },
  prestige_prive: {
    cover: require('@/assets/create-covers/prestige-prive.jpg'),
    mini: require('@/assets/create-covers/prestige-prive-mini.jpg'),
    glow: '#2A1A12',
  },
  associations_communautes: {
    cover: require('@/assets/create-covers/associations-communautes.jpg'),
    mini: require('@/assets/create-covers/associations-communautes-mini.jpg'),
    glow: '#1D3F86',
  },
  culture_tradition: {
    cover: require('@/assets/create-covers/culture-tradition.jpg'),
    mini: require('@/assets/create-covers/culture-tradition-mini.jpg'),
    glow: '#5A2A12',
  },
  institutionnel_officiel: {
    cover: require('@/assets/create-covers/institutionnel-officiel.jpg'),
    mini: require('@/assets/create-covers/institutionnel-officiel-mini.jpg'),
    glow: '#12285A',
  },
};
COVERS.ceremonies_famille = COVERS.famille_ceremonies;

export function createFamilyCover(familyId: string): CreateFamilyCover | undefined {
  return COVERS[familyId];
}
