import type { EstablishmentType } from '@/types/professional-application';
import type { VenueVisitorTheme } from './themes';
import {
  INVORA_PASS_COVER_PATTERN,
  INVORA_PASS_PAGE,
  invoraPassTheme,
  venueVisitorThemeFromPass,
} from './invora-pass-theme';

/** Peau Bandia v2 — désormais dérivée du pack v3 (teinte oklch, un gabarit). */
export type ZipBandiaSkin = {
  paper: boolean;
  bg: string;
  bgAlt: string;
  text: string;
  muted: string;
  accent: string;
  hole: '#161826';
  coverPattern: string;
};

const TYPES: EstablishmentType[] = [
  'musee',
  'institution_culturelle',
  'galerie',
  'parc',
  'parc_animalier',
  'parc_attractions',
  'exposition',
  'site_touristique',
  'centre_culturel',
  'salle_espace_loisirs',
  'salle_theatre',
  'complexe_sportif',
  'hotel',
  'conference',
  'foire',
  'autre',
];

export const ZIP_BANDIA_SKINS: Record<EstablishmentType, ZipBandiaSkin> = Object.fromEntries(
  TYPES.map((type) => {
    const t = invoraPassTheme(type);
    return [
      type,
      {
        paper: false,
        bg: t.ground[0],
        bgAlt: t.ground[2],
        text: '#e9e9ed',
        muted: '#8b8b9a',
        accent: t.accent,
        hole: INVORA_PASS_PAGE,
        coverPattern: INVORA_PASS_COVER_PATTERN,
      } satisfies ZipBandiaSkin,
    ];
  }),
) as Record<EstablishmentType, ZipBandiaSkin>;

export function bandiaThemeForType(type: EstablishmentType): VenueVisitorTheme {
  return venueVisitorThemeFromPass(type);
}
