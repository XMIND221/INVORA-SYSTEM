import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { InvoraCardPalette } from '@/lib/invora-card/types';

export type InvoraLightTheme = InvoraCardPalette & {
  /** Couleur lumière centrale immersive */
  lightCore: string;
  /** Dégradé bas (3 stops) */
  gradientBottom: [string, string, string];
  ambianceLabel: string;
};

export type ThemeKey =
  | 'champagne_or'
  | 'bleu_perle'
  | 'violet_prestige'
  | 'rouge_electrique'
  | 'orange_neon'
  | 'noir_or'
  | 'vert_energie'
  | 'bleu_prestige'
  | 'ambre_vendre';

const THEMES: Record<ThemeKey, InvoraLightTheme> = {
  champagne_or: {
    primary: '#1A1410',
    accent: '#9C87CC',
    text: '#FBF6EA',
    surface: '#0A0806',
    ink: '#F5EDD8',
    lightCore: 'rgba(156, 135, 204, 0.45)',
    gradientBottom: ['rgba(10,8,6,0)', 'rgba(26,20,16,0.72)', '#0A0806'],
    ambianceLabel: 'Lilas · Pourpre',
  },
  bleu_perle: {
    primary: '#0E1A28',
    accent: '#A8C8E8',
    text: '#F0F7FC',
    surface: '#061018',
    ink: '#D4E8F8',
    lightCore: 'rgba(168, 200, 232, 0.42)',
    gradientBottom: ['rgba(6,16,24,0)', 'rgba(14,26,40,0.78)', '#061018'],
    ambianceLabel: 'Bleu Perle',
  },
  violet_prestige: {
    primary: '#1A1028',
    accent: '#9B7FD4',
    text: '#F5F0FF',
    surface: '#0A0612',
    ink: '#E8D9FF',
    lightCore: 'rgba(155, 127, 212, 0.4)',
    gradientBottom: ['rgba(10,6,18,0)', 'rgba(26,16,40,0.75)', '#0A0612'],
    ambianceLabel: 'Violet Prestige',
  },
  rouge_electrique: {
    primary: '#1A0808',
    accent: '#EF4444',
    text: '#FFF5F5',
    surface: '#0A0404',
    ink: '#FECACA',
    lightCore: 'rgba(239, 68, 68, 0.38)',
    gradientBottom: ['rgba(10,4,4,0)', 'rgba(26,8,8,0.8)', '#0A0404'],
    ambianceLabel: 'Rouge Électrique',
  },
  orange_neon: {
    primary: '#1A0F06',
    accent: '#F97316',
    text: '#FFF7ED',
    surface: '#0A0604',
    ink: '#FED7AA',
    lightCore: 'rgba(249, 115, 22, 0.42)',
    gradientBottom: ['rgba(10,6,4,0)', 'rgba(26,15,6,0.78)', '#0A0604'],
    ambianceLabel: 'Orange Néon',
  },
  noir_or: {
    primary: '#0A0A0A',
    accent: '#9D88E6',
    text: '#F5F1E8',
    surface: '#050505',
    ink: '#E8D9B5',
    lightCore: 'rgba(157, 136, 230, 0.35)',
    gradientBottom: ['rgba(5,5,5,0)', 'rgba(10,10,10,0.85)', '#050505'],
    ambianceLabel: 'Noir & Pourpre',
  },
  vert_energie: {
    primary: '#0A1A10',
    accent: '#22C55E',
    text: '#F0FDF4',
    surface: '#040A06',
    ink: '#BBF7D0',
    lightCore: 'rgba(34, 197, 94, 0.38)',
    gradientBottom: ['rgba(4,10,6,0)', 'rgba(10,26,16,0.78)', '#040A06'],
    ambianceLabel: 'Vert Énergie',
  },
  bleu_prestige: {
    primary: '#0A1428',
    accent: '#3B82F6',
    text: '#EFF6FF',
    surface: '#040818',
    ink: '#BFDBFE',
    lightCore: 'rgba(59, 130, 246, 0.4)',
    gradientBottom: ['rgba(4,8,24,0)', 'rgba(10,20,40,0.8)', '#040818'],
    ambianceLabel: 'Bleu Prestige',
  },
  ambre_vendre: {
    primary: '#1A1208',
    accent: '#F59E0B',
    text: '#FFFBEB',
    surface: '#0A0804',
    ink: '#FDE68A',
    lightCore: 'rgba(245, 158, 11, 0.42)',
    gradientBottom: ['rgba(10,8,4,0)', 'rgba(26,18,8,0.78)', '#0A0804'],
    ambianceLabel: 'Ambre Billetterie',
  },
};

const SLUG_THEME: Partial<Record<CreativeCategorySlug, ThemeKey>> = {
  mariage: 'champagne_or',
  fiancailles: 'champagne_or',
  bapteme: 'bleu_perle',
  anniversaire: 'violet_prestige',
  ceremonie_religieuse: 'bleu_perle',
  concert: 'rouge_electrique',
  festival: 'orange_neon',
  showcase: 'rouge_electrique',
  spectacle: 'rouge_electrique',
  projection: 'noir_or',
  gala: 'noir_or',
  gala_prive: 'noir_or',
  diner_prive: 'noir_or',
  cocktail_prive: 'noir_or',
  sport: 'vert_energie',
  conference: 'bleu_prestige',
  seminaire: 'bleu_prestige',
  formation: 'bleu_prestige',
  networking: 'bleu_prestige',
  entreprise: 'bleu_prestige',
  exposition: 'bleu_prestige',
  foire: 'orange_neon',
  lancement: 'bleu_prestige',
  soiree_payante: 'noir_or',
  evenement_culturel: 'violet_prestige',
};

export function invoraLightTheme(
  categorySlug: CreativeCategorySlug | '',
  universe: 'inviter' | 'vendre' = 'inviter',
): InvoraLightTheme {
  if (universe === 'vendre' && !SLUG_THEME[categorySlug as CreativeCategorySlug]) {
    return THEMES.ambre_vendre;
  }
  const key = SLUG_THEME[categorySlug as CreativeCategorySlug] ?? 'champagne_or';
  return THEMES[key];
}

/** @deprecated use invoraLightTheme */
export function invoraCardPalette(
  categorySlug: CreativeCategorySlug | '',
  universe: 'inviter' | 'vendre' = 'inviter',
): InvoraCardPalette {
  const t = invoraLightTheme(categorySlug, universe);
  return {
    primary: t.primary,
    accent: t.accent,
    text: t.text,
    surface: t.surface,
    ink: t.ink,
  };
}
