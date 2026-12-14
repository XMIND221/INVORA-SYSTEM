import type { EstablishmentType } from '@/types/professional-application';
import { colors, isLightCanvas } from '../../src/mobile-design/colors';

/** Thème = couleurs seulement. Le layout (style) reste celui du type de lieu. */
export type VenueVisitorTheme = {
  id: string;
  label: string;
  /** Fond clair papier vs nuit. */
  paper: boolean;
  bg: string;
  bgAlt: string;
  text: string;
  muted: string;
  accent: string;
  gold: string;
  ivory: string;
  overlay: string;
  fieldBg: string;
  hole: string;
};

export const VENUE_VISITOR_THEMES: readonly VenueVisitorTheme[] = [
  {
    id: 'nuit_or',
    label: 'Nuit or',
    paper: false,
    bg: '#0B0E13',
    bgAlt: '#141821',
    text: '#FFF8EE',
    muted: '#C4B8A8',
    accent: '#9D88E6',
    gold: '#9D88E6',
    ivory: '#F5EFE0',
    overlay: 'rgba(11,14,19,0.62)',
    fieldBg: 'rgba(255,248,238,0.08)',
    hole: '#0B0E13',
  },
  {
    id: 'ivoire_braise',
    label: 'Ivoire braise',
    paper: true,
    bg: '#F3EDE3',
    bgAlt: '#E8DFD2',
    text: '#1A120E',
    muted: '#6B5748',
    accent: '#C2562A',
    gold: '#9D88E6',
    ivory: '#FFF8EE',
    overlay: 'rgba(116,52,26,0.28)',
    fieldBg: 'rgba(255,255,255,0.55)',
    hole: '#0B0E13',
  },
  {
    id: 'sable',
    label: 'Sable',
    paper: true,
    bg: '#E8D9C4',
    bgAlt: '#C1BAD2',
    text: '#2A2218',
    muted: '#7A6A54',
    accent: '#6B5891',
    gold: '#9D88E6',
    ivory: '#F7F0E4',
    overlay: 'rgba(42,34,24,0.35)',
    fieldBg: 'rgba(255,248,238,0.5)',
    hole: '#0B0E13',
  },
  {
    id: 'foret',
    label: 'Forêt',
    paper: false,
    bg: '#121A14',
    bgAlt: '#1A261C',
    text: '#EAF3EA',
    muted: '#9BB09C',
    accent: '#6B8F71',
    gold: '#9D88E6',
    ivory: '#EAF3EA',
    overlay: 'rgba(18,26,20,0.58)',
    fieldBg: 'rgba(234,243,234,0.08)',
    hole: '#0B0E13',
  },
  {
    id: 'marine',
    label: 'Marine profond',
    paper: false,
    bg: '#10141C',
    bgAlt: '#171D28',
    text: '#E8EEF6',
    muted: '#8A97AB',
    accent: '#6A7FA3',
    gold: '#9D88E6',
    ivory: '#E8EEF6',
    overlay: 'rgba(16,20,28,0.6)',
    fieldBg: 'rgba(232,238,246,0.08)',
    hole: '#0B0E13',
  },
  {
    id: 'rubis',
    label: 'Rubis',
    paper: false,
    bg: '#160E12',
    bgAlt: '#22141A',
    text: '#F8EEEF',
    muted: '#C4A0A6',
    accent: '#A33A48',
    gold: '#9D88E6',
    ivory: '#F8EEEF',
    overlay: 'rgba(22,14,18,0.55)',
    fieldBg: 'rgba(248,238,239,0.08)',
    hole: '#0B0E13',
  },
  {
    id: 'pierre',
    label: 'Pierre',
    paper: true,
    bg: '#D8D4CC',
    bgAlt: '#C9C4BA',
    text: '#1C1B18',
    muted: '#6E6A62',
    accent: '#8A8478',
    gold: '#9D88E6',
    ivory: '#F2EFE8',
    overlay: 'rgba(28,27,24,0.4)',
    fieldBg: 'rgba(242,239,232,0.55)',
    hole: '#0B0E13',
  },
  {
    id: 'champagne',
    label: 'Parchemin lilas',
    paper: true,
    bg: '#F0E6D2',
    bgAlt: '#E4D6BA',
    text: '#2C2414',
    muted: '#8A7A58',
    accent: '#8372AC',
    gold: '#9D88E6',
    ivory: '#FFF8EE',
    overlay: 'rgba(44,36,20,0.32)',
    fieldBg: 'rgba(255,248,238,0.5)',
    hole: '#0B0E13',
  },
  {
    id: 'encre',
    label: 'Encre',
    paper: false,
    bg: '#0C0C0F',
    bgAlt: '#16161A',
    text: '#E9E6DE',
    muted: '#9A968C',
    accent: '#9D88E6',
    gold: '#9D88E6',
    ivory: '#E9E6DE',
    overlay: 'rgba(12,12,15,0.62)',
    fieldBg: 'rgba(233,230,222,0.08)',
    hole: '#0B0E13',
  },
  {
    id: 'terracotta',
    label: 'Terracotta',
    paper: false,
    bg: '#1A1210',
    bgAlt: '#261814',
    text: '#FAD5C0',
    muted: '#C89A82',
    accent: '#E4703A',
    gold: '#9D88E6',
    ivory: '#FAD5C0',
    overlay: 'rgba(26,18,16,0.55)',
    fieldBg: 'rgba(250,213,192,0.1)',
    hole: '#0B0E13',
  },
  {
    id: 'brume',
    label: 'Brume',
    paper: true,
    bg: '#E4E2DC',
    bgAlt: '#D4D1C9',
    text: '#22241F',
    muted: '#6F7268',
    accent: '#8B9084',
    gold: '#9D88E6',
    ivory: '#F4F2EC',
    overlay: 'rgba(34,36,31,0.38)',
    fieldBg: 'rgba(244,242,236,0.55)',
    hole: '#0B0E13',
  },
  {
    id: 'emeraude',
    label: 'Émeraude',
    paper: false,
    bg: '#0E1614',
    bgAlt: '#15221E',
    text: '#E4F4EE',
    muted: '#8BB8A8',
    accent: '#3D8F78',
    gold: '#9D88E6',
    ivory: '#E4F4EE',
    overlay: 'rgba(14,22,20,0.58)',
    fieldBg: 'rgba(228,244,238,0.08)',
    hole: '#0B0E13',
  },
  {
    id: 'graphite',
    label: 'Graphite',
    paper: false,
    bg: '#141416',
    bgAlt: '#1C1C20',
    text: '#EEECE8',
    muted: '#9A9894',
    accent: '#B8B2A6',
    gold: '#9D88E6',
    ivory: '#EEECE8',
    overlay: 'rgba(20,20,22,0.6)',
    fieldBg: 'rgba(238,236,232,0.08)',
    hole: '#0B0E13',
  },
  {
    id: 'soleil_doux',
    label: 'Soleil doux',
    paper: true,
    bg: '#F6E8C8',
    bgAlt: '#C3B7DD',
    text: '#2A1E0C',
    muted: '#5D5179',
    accent: '#CFC3FA',
    gold: '#9D88E6',
    ivory: '#FFF8EE',
    overlay: 'rgba(42,30,12,0.3)',
    fieldBg: 'rgba(255,248,238,0.5)',
    hole: '#0B0E13',
  },
  {
    id: 'nuit_ivoire',
    label: 'Nuit ivoire',
    paper: false,
    bg: '#0B0E13',
    bgAlt: '#16140F',
    text: '#F5EFE0',
    muted: '#C9BFA8',
    accent: '#F5EFE0',
    gold: '#9D88E6',
    ivory: '#F5EFE0',
    overlay: 'rgba(11,14,19,0.5)',
    fieldBg: 'rgba(245,239,224,0.1)',
    hole: '#0B0E13',
  },
] as const;

export type VenueVisitorThemeId = (typeof VENUE_VISITOR_THEMES)[number]['id'];

const THEME_BY_ID = Object.fromEntries(VENUE_VISITOR_THEMES.map((t) => [t.id, t])) as Record<
  string,
  VenueVisitorTheme
>;

/** Thème catalogue par type — couleurs du ZIP, pas un 2e layout. */
export const DEFAULT_THEME_BY_TYPE: Record<EstablishmentType, VenueVisitorThemeId> = {
  musee: 'ivoire_braise',
  institution_culturelle: 'marine',
  galerie: 'encre',
  parc: 'foret',
  parc_animalier: 'nuit_or',
  parc_attractions: 'soleil_doux',
  exposition: 'pierre',
  site_touristique: 'sable',
  centre_culturel: 'terracotta',
  salle_espace_loisirs: 'graphite',
  salle_theatre: 'rubis',
  complexe_sportif: 'emeraude',
  hotel: 'champagne',
  conference: 'encre',
  foire: 'brume',
  autre: 'nuit_ivoire',
};

export function venueVisitorThemeById(id?: string | null): VenueVisitorTheme {
  if (id && THEME_BY_ID[id]) return THEME_BY_ID[id]!;
  return THEME_BY_ID.nuit_or!;
}

export function themeForEstablishment(
  type: EstablishmentType,
  themeId?: string | null,
): VenueVisitorTheme {
  if (themeId && THEME_BY_ID[themeId]) return THEME_BY_ID[themeId]!;
  return venueVisitorThemeById(DEFAULT_THEME_BY_TYPE[type]);
}

/** Chrome tickets = charte Braise de l’app (nuit / papier), pas les palettes ZIP. */
export function appCharterPassTheme(): VenueVisitorTheme {
  const paper = isLightCanvas();
  return {
    id: 'app_charter',
    label: 'INVORA',
    paper,
    bg: colors.surface,
    bgAlt: colors.bgSecondary,
    text: colors.textPrimary,
    muted: colors.textSecondary,
    accent: colors.accent,
    gold: colors.accent,
    ivory: colors.warmForeground,
    overlay: paper ? 'rgba(28,20,16,0.42)' : 'rgba(11,14,19,0.58)',
    fieldBg: paper ? 'rgba(255,255,255,0.62)' : colors.surfaceElevated,
    hole: colors.bgBase,
  };
}
