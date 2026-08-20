import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { CardLayoutFamily } from '@/lib/category-event-matrix';
import type { ExperienceUniverse } from '@/types/experience-create';

export type CardFrameStyle = 'gold_editorial' | 'minimal_corporate' | 'ticket_stub';

export type RoleBadgeStyle = 'guest' | 'premium' | 'press' | 'team' | 'restricted';

export type CardModelBlocks = {
  showPrice: boolean;
  showPurchaseQr: boolean;
  /** INVITER · Carte Officielle — QR réclamation accès événement */
  showClaimQr: boolean;
  showAccessQr: boolean;
  showGuestName: boolean;
  allowTitleStack: boolean;
  roleBadgeAlign: 'center' | 'left';
  emphasizeMeta: boolean;
  showSideAccent: boolean;
};

export type InvoraCardPalette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
};

export type InvoraCardProps = {
  title: string;
  subtitle: string;
  dateLabel: string;
  location: string;
  locationAddress: string;
  coverUri: string | null;
  organizer: string;
  categoryLabel: string;
  categorySlug: CreativeCategorySlug | '';
  universe: ExperienceUniverse;
  palette: InvoraCardPalette;
  /** communication = carte officielle · access = carte invité/billet individuel */
  mode?: 'communication' | 'access' | 'publish';
  accessRoleLabel?: string;
  guestName?: string;
  /** QR accès personnel — mode access uniquement */
  qrValue?: string;
  /** VENDRE · mode communication — lien billetterie */
  purchaseUrl?: string;
  /** INVITER · mode communication — lien réclamation accès (QR Carte Officielle) */
  claimUrl?: string;
  /** VENDRE · prix d'appel affiché sur la carte */
  priceLabel?: string;
  /** Famille layout — résolu depuis la matrice catégorie */
  layoutFamily?: CardLayoutFamily;
  frameStyle?: CardFrameStyle;
  roleAccent?: string;
  roleBadgeStyle?: RoleBadgeStyle;
  blocks?: CardModelBlocks;
  accessCode?: string;
};

export const INVORA_CARD_WIDTH = 1080;
export const INVORA_CARD_HEIGHT = 1920;

export type InvoraCardMode = NonNullable<InvoraCardProps['mode']>;
