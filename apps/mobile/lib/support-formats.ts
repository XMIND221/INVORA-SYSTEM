export type SupportKind =
  | 'affiche'
  | 'invitation'
  | 'billet'
  | 'badge'
  | 'digital'
  | 'qr'
  | 'post'
  | 'story'
  | 'whatsapp'
  | 'banniere'
  | 'facebook'
  | 'linkedin'
  | 'mediakit';

export type SupportFormat = {
  kind: SupportKind;
  label: string;
  aspectRatio: number;
  width: number;
  height: number;
  description: string;
};

export const SUPPORT_FORMATS: SupportFormat[] = [
  { kind: 'affiche', label: 'Affiche', aspectRatio: 9 / 16, width: 1080, height: 1920, description: 'Vertical · Story · Poster' },
  { kind: 'invitation', label: 'Invitation', aspectRatio: 3 / 4, width: 1080, height: 1440, description: 'Élégant · orienté invité' },
  { kind: 'billet', label: 'Billet', aspectRatio: 2.4, width: 1200, height: 500, description: 'Format ticket événement' },
  { kind: 'badge', label: 'Badge', aspectRatio: 0.72, width: 400, height: 560, description: 'Badge staff vertical' },
  { kind: 'digital', label: 'Pass', aspectRatio: 1.586, width: 1032, height: 650, description: 'Apple Wallet style' },
  { kind: 'qr', label: 'QR', aspectRatio: 1, width: 512, height: 512, description: 'Scanner terrain' },
  { kind: 'post', label: 'Post', aspectRatio: 1, width: 1080, height: 1080, description: 'Instagram 1080×1080' },
  { kind: 'story', label: 'Story', aspectRatio: 9 / 16, width: 1080, height: 1920, description: 'Instagram Story' },
  { kind: 'whatsapp', label: 'WhatsApp', aspectRatio: 9 / 16, width: 1080, height: 1920, description: 'Statut WhatsApp' },
  { kind: 'banniere', label: 'Bannière', aspectRatio: 1.91, width: 1200, height: 628, description: 'Banner web' },
  { kind: 'facebook', label: 'Facebook', aspectRatio: 1.91, width: 1200, height: 628, description: 'Facebook Cover' },
  { kind: 'linkedin', label: 'LinkedIn', aspectRatio: 4, width: 1200, height: 300, description: 'LinkedIn Event' },
  { kind: 'mediakit', label: 'Media Kit', aspectRatio: 1.414, width: 1200, height: 848, description: 'Kit presse A4' },
];

/** Supports affichés dans le preview temps réel (ordre UX) */
export const LIVE_PREVIEW_SUPPORTS: SupportKind[] = [
  'affiche',
  'invitation',
  'billet',
  'badge',
  'digital',
  'story',
  'post',
  'whatsapp',
  'facebook',
  'linkedin',
  'banniere',
  'mediakit',
  'qr',
];

export function formatForKind(kind: SupportKind): SupportFormat {
  return SUPPORT_FORMATS.find((f) => f.kind === kind) ?? SUPPORT_FORMATS[0];
}
