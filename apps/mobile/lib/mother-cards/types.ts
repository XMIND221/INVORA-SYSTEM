/** Métadonnées Mother Card officielles — tous packs ZIP. */
export type OfficialMotherCardLayout =
  | 'bottom-left'
  | 'top-banner'
  | 'center-stage'
  | 'side-rail'
  | 'lower-third';

export type HeritageMotif = 'kente' | 'adinkra' | 'mask' | 'bogolan' | 'calabash' | 'drum';
export type HeritageBorder = 'double' | 'single' | 'none' | 'dashed';

export type HeritageCardSpec = {
  subtitle: string;
  titleLines: string[];
  dateSample: string;
  placeSample: string;
  motif: HeritageMotif;
  border: HeritageBorder;
  colors: { bg: string; ink: string; gold: string; accent: string };
};

export type EducationLayoutId =
  | 'journee-culturelle'
  | 'concours'
  | 'remise-prix'
  | 'forum-etudiant'
  | 'soutenance'
  | 'conference'
  | 'portes-ouvertes';

export type EducationCardSpec = {
  layoutId: EducationLayoutId;
  titleLines: string[];
  quote?: string;
  dateSample: string;
  placeSample: string;
  /** Chrome claire (parchemin) vs sombre. */
  tone: 'dark' | 'light';
};

export type PrestigeVariant =
  | 'gala'
  | 'diner'
  | 'vip'
  | 'reception'
  | 'cocktail'
  | 'club'
  | 'rencontre';

export type PrestigeCardSpec = {
  variant: PrestigeVariant;
  motif: string;
  accent: string;
  /** Gradient Tailwind-like overlay hint for Shell. */
  overlay: 'gala' | 'diner' | 'vip' | 'reception' | 'cocktail' | 'club' | 'rencontre';
  ctaLabel: string;
};

export type CommunityLayoutId =
  | 'editorial'
  | 'manifesto'
  | 'postcard'
  | 'globe'
  | 'blueprint'
  | 'stamp'
  | 'ribbon';

export type CommunityCardSpec = {
  layoutId: CommunityLayoutId;
  subtitle: string;
  essence: string;
  /** Accent hex (oklch ZIP converti). */
  accent: string;
};

export type InstitutionnelLayoutId =
  | 'ceremonie'
  | 'inauguration'
  | 'diplomatique'
  | 'administrative'
  | 'forum'
  | 'reception';

export type InstitutionnelCardSpec = {
  layoutId: InstitutionnelLayoutId;
  /** Accent hex (oklch ZIP converti). */
  accent: string;
  /** Vol. I–VI */
  vol: string;
  /** Titre poétique ZIP (ex. Le Protocole). */
  poeticTitle: string;
  /** Partie italic du titre si scindée (ex. Ouverture). */
  poeticItalic?: string;
  /** Sous-label mono (Protocol & Prestige, Diplomacy…). */
  subtitle: string;
  blurb: string;
  motto: string;
  /** Lettre sceau (P, R…). */
  sealLetter?: string;
};

export type BusinessLayoutId =
  | 'monolith'
  | 'gala'
  | 'spotlight'
  | 'podium'
  | 'manuscript'
  | 'atelier'
  | 'lounge'
  | 'vip'
  | 'assembly';

export type BusinessCardSpec = {
  layoutId: BusinessLayoutId;
  accent: string;
  accent2: string;
  /** Titre artistique ZIP (Monolith, Keynote…). */
  artisticTitle: string;
  subtitle: string;
  tagline: string;
  ambiance: string[];
};

export type ReligionLayoutId =
  | 'shaft-bottom'
  | 'stage-top-left'
  | 'candle-corner'
  | 'horizon-top'
  | 'lantern-side'
  | 'table-split'
  | 'sky-banner'
  | 'circle-center';

export type ReligionCardSpec = {
  layoutId: ReligionLayoutId;
  accent: string;
  tagline: string;
  identity: string;
};

export type OfficialMotherCardMeta = {
  id: string;
  index: string;
  serial: string;
  category: string;
  tagline: string;
  ambiance: string;
  universe: string;
  layout: OfficialMotherCardLayout;
  glow: string;
  palette: { name: string; value: string }[];
  /** Chemin relatif sous assets/mother-cards/<famille>/ */
  assetPath: string;
  /** Module Metro (require) — préféré pour Image source= sur web/natif. */
  assetModule?: number;
  /** Pack Culture & Tradition — composition heritage ZIP. */
  heritage?: HeritageCardSpec;
  /** Pack Éducation & Jeunesse — InvoraFrame + art ZIP. */
  education?: EducationCardSpec;
  /** Pack Prestige & Privé — Shell + 7 variants ZIP. */
  prestige?: PrestigeCardSpec;
  /** Pack Associations & Communautés — CardChrome + 7 layouts ZIP. */
  community?: CommunityCardSpec;
  /** Pack Institutionnel & Officiel — digital-aura ZIP. */
  institutionnel?: InstitutionnelCardSpec;
  /** Pack Business & Professionnel — signature-cards ZIP. */
  business?: BusinessCardSpec;
  /** Pack Religion & Spiritualité — divine-mother-cards ZIP. */
  religion?: ReligionCardSpec;
};
