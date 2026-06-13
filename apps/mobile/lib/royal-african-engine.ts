/**
 * Royal African Engine — signature africaine haut de gamme INVORA
 * Inspirations : Dakar · Abidjan · Lagos · Accra · Marrakech · Kigali
 * Motifs : Bogolan · Kente · Wax premium · Architecture moderne
 */

export type AfricanCityInspiration = 'dakar' | 'abidjan' | 'lagos' | 'accra' | 'marrakech' | 'kigali';

export type RoyalAfricanPattern = 'kente' | 'bogolan' | 'wax' | 'adinkra' | 'terracotta' | 'modern';

export type RoyalAfricanSpec = {
  city: AfricanCityInspiration;
  pattern: RoyalAfricanPattern;
  bandColors: [string, string, string, string];
  accentWarm: string;
  accentCool: string;
  textureOpacity: number;
  architecture: 'modern' | 'heritage' | 'fusion';
};

const CITY_SPECS: Record<AfricanCityInspiration, RoyalAfricanSpec> = {
  dakar: {
    city: 'dakar',
    pattern: 'kente',
    bandColors: ['#E11D48', '#D4AF37', '#1A1028', '#F59E0B'],
    accentWarm: '#E11D48',
    accentCool: '#38BDF8',
    textureOpacity: 0.18,
    architecture: 'fusion',
  },
  abidjan: {
    city: 'abidjan',
    pattern: 'wax',
    bandColors: ['#F97316', '#16A34A', '#1E1B4B', '#EAB308'],
    accentWarm: '#F97316',
    accentCool: '#22D3EE',
    textureOpacity: 0.15,
    architecture: 'modern',
  },
  lagos: {
    city: 'lagos',
    pattern: 'adinkra',
    bandColors: ['#A855F7', '#E11D48', '#0A0A0A', '#D4AF37'],
    accentWarm: '#E11D48',
    accentCool: '#A855F7',
    textureOpacity: 0.2,
    architecture: 'modern',
  },
  accra: {
    city: 'accra',
    pattern: 'kente',
    bandColors: ['#DC2626', '#16A34A', '#EAB308', '#1A1028'],
    accentWarm: '#DC2626',
    accentCool: '#16A34A',
    textureOpacity: 0.16,
    architecture: 'heritage',
  },
  marrakech: {
    city: 'marrakech',
    pattern: 'terracotta',
    bandColors: ['#C2410C', '#D4AF37', '#7C2D12', '#1A1028'],
    accentWarm: '#C2410C',
    accentCool: '#0EA5E9',
    textureOpacity: 0.14,
    architecture: 'heritage',
  },
  kigali: {
    city: 'kigali',
    pattern: 'modern',
    bandColors: ['#0EA5E9', '#22C55E', '#1E293B', '#F8FAFC'],
    accentWarm: '#22C55E',
    accentCool: '#0EA5E9',
    textureOpacity: 0.1,
    architecture: 'modern',
  },
};

/** Map sous-style royal → inspiration ville */
const SUBSTYLE_CITY: Record<number, AfricanCityInspiration> = {
  1: 'dakar', // Heritage
  2: 'dakar', // Dakar
  3: 'accra', // Sahel
  4: 'lagos', // Kente
  5: 'marrakech', // Prestige
};

export function royalAfricanForSubStyle(subStyleIndex: number): RoyalAfricanSpec {
  const city = SUBSTYLE_CITY[subStyleIndex] ?? 'dakar';
  return CITY_SPECS[city];
}

export function kenteBandStyle(spec: RoyalAfricanSpec): { colors: string[]; height: number } {
  return {
    colors: [...spec.bandColors],
    height: spec.architecture === 'heritage' ? 10 : 8,
  };
}

export const ROYAL_AFRICAN_TAGLINE = 'Signature africaine · luxe contemporain';
