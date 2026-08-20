/** 15 Mother Cards uniques — identité par sous-catégorie canonique. */
export type EssenceCardVariantId =
  | 'mariage'
  | 'bapteme'
  | 'anniversaire'
  | 'religieux'
  | 'gala_prive'
  | 'business'
  | 'entreprise'
  | 'concert'
  | 'spectacle'
  | 'festival'
  | 'showcase'
  | 'gala'
  | 'sport'
  | 'foire'
  | 'culturel';

export type CutShape =
  | 'arch'
  | 'soft-curve'
  | 'angle'
  | 'diagonal'
  | 'motion'
  | 'heritage'
  | 'prestige'
  | 'wave';

export type EssenceVariantStyle = {
  id: EssenceCardVariantId;
  kicker: string;
  fontFamily: string;
  fontStyle?: 'italic' | 'normal';
  fontWeight: '300' | '400' | '500' | '600' | '700';
  letterSpacing?: number;
  textTransform?: 'uppercase' | 'none';
  /** Dégradé bas — photo visible en haut */
  veilColors: readonly [string, string, string, string];
  veilLocations: readonly [number, number, number, number];
  accent: string;
  cut: CutShape;
};
