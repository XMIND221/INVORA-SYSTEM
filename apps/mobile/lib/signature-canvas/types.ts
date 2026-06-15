import type { SupportKind } from '@/lib/support-formats';

/** 10 directions mariage — 1 kit = 1 template unique (aucun partage) */
export type SignatureTemplateId =
  | 'golden-veil-arch'
  | 'heritage-parchment'
  | 'magazine-split'
  | 'eternal-garden'
  | 'noir-silhouette'
  | 'kente-coronation'
  | 'boho-dusk-story'
  | 'crystal-lounge'
  | 'sunset-embrace'
  | 'cinema-legacy';

export type SignaturePalette = {
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
};

export type ArtDirection = {
  templateId: SignatureTemplateId;
  kitIndex: number;
  label: string;
  tagline: string;
  tags: string[];
  palette: SignaturePalette;
  badge?: string;
  primarySupportKind: SupportKind;
};

export type ComposedHeadline =
  | { mode: 'couple'; line1: string; connector: string; line2: string }
  | { mode: 'single'; text: string };

export type ComposedSignature = {
  eyebrow: string;
  headline: ComposedHeadline;
  subline: string;
  meta: string;
  footer: string;
  /** Photo obligatoire — jamais de design sans image uploadée */
  photoUri: string;
};

export type SignatureComposerInput = {
  title: string;
  subtitle?: string;
  dateLabel?: string;
  location?: string;
  locationAddress?: string;
  coverUri?: string | null;
  organizer?: string;
  categoryLabel?: string;
};

export type SignatureCanvasProps = {
  artDirection: ArtDirection;
  composed: ComposedSignature;
  width: number;
  height: number;
};

export function hasUploadedPhoto(input: Pick<SignatureComposerInput, 'coverUri'>): boolean {
  return Boolean(input.coverUri?.trim());
}
