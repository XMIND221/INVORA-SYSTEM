import type { StyleKit } from '@/lib/style-kits/types';
import type { ArtDirection, SignatureTemplateId } from '@/lib/signature-canvas/types';
import type { SupportKind } from '@/lib/support-formats';

type MariageKitKey =
  | 'voile_or'
  | 'heritage_invite'
  | 'passeport_union'
  | 'jardin_voeux'
  | 'noir_promesse'
  | 'kente_royal'
  | 'boheme_story'
  | 'cristal_palais'
  | 'sunset_digital'
  | 'couture_editorial';

type MariageDirectionSpec = {
  templateId: SignatureTemplateId;
  label: string;
  tagline: string;
  tags: string[];
  badge?: string;
  primary: string;
  accent: string;
  text: string;
  surface: string;
  ink: string;
  primarySupportKind: SupportKind;
};

/** 10 kits · 10 templates uniques — aucune réutilisation */
const MARIAGE_DIRECTIONS: Record<MariageKitKey, MariageDirectionSpec> = {
  voile_or: {
    templateId: 'golden-veil-arch',
    label: 'Voile d\'Or',
    tagline: 'Arche dorée · voile royal',
    tags: ['Royal', 'Or', 'Arché'],
    badge: 'INVITATION ROYALE',
    primary: '#D4AF37',
    accent: '#FDF6EC',
    text: '#FAFAF9',
    surface: '#1A1028',
    ink: '#0A0A0A',
    primarySupportKind: 'affiche',
  },
  heritage_invite: {
    templateId: 'heritage-parchment',
    label: 'Carte Héritage',
    tagline: 'Parchemin · portrait ovale',
    tags: ['Héritage', 'Parchemin'],
    badge: 'CARTE D\'INVITATION',
    primary: '#8B7355',
    accent: '#FAF7F2',
    text: '#2C1810',
    surface: '#FAF7F2',
    ink: '#3D2B1F',
    primarySupportKind: 'invitation',
  },
  passeport_union: {
    templateId: 'magazine-split',
    label: 'Passeport d\'Union',
    tagline: 'Split magazine · luxe contemporain',
    tags: ['Magazine', 'Pass'],
    primary: '#C9A962',
    accent: '#0F172A',
    text: '#F8FAFC',
    surface: '#1E293B',
    ink: '#0F172A',
    primarySupportKind: 'digital',
  },
  jardin_voeux: {
    templateId: 'eternal-garden',
    label: 'Jardin des Vœux',
    tagline: '~ là où grandit l\'amour ~',
    tags: ['Botanique', 'Arche'],
    primary: '#C4714A',
    accent: '#6B8E6B',
    text: '#1E3A2F',
    surface: '#F0FDF4',
    ink: '#14532D',
    primarySupportKind: 'affiche',
  },
  noir_promesse: {
    templateId: 'noir-silhouette',
    label: 'Noir & Promesse',
    tagline: 'Portrait plein cadre · promesse',
    tags: ['Noir', 'Portrait'],
    primary: '#FFFFFF',
    accent: '#E8E8E8',
    text: '#FFFFFF',
    surface: '#0A0A0A',
    ink: '#000000',
    primarySupportKind: 'invitation',
  },
  kente_royal: {
    templateId: 'kente-coronation',
    label: 'Royauté Kente',
    tagline: 'Couronnement afro-luxe',
    tags: ['Kente', 'Trône'],
    badge: 'CÉLÉBRATION ROYALE',
    primary: '#C41E3A',
    accent: '#FFD700',
    text: '#FFFBEB',
    surface: '#1A0F0A',
    ink: '#0C0705',
    primarySupportKind: 'affiche',
  },
  boheme_story: {
    templateId: 'boho-dusk-story',
    label: 'Bohème Florale',
    tagline: 'Story immersive · crépuscule',
    tags: ['Bohème', 'Story'],
    primary: '#E8B4B8',
    accent: '#5C4033',
    text: '#FFF8F0',
    surface: '#2D1B2E',
    ink: '#1A1028',
    primarySupportKind: 'story',
  },
  cristal_palais: {
    templateId: 'crystal-lounge',
    label: 'Cristal de Palais',
    tagline: 'Portrait glacé · reflets',
    tags: ['Cristal', 'Lounge'],
    primary: '#7DD3FC',
    accent: '#1E3A5F',
    text: '#F0F9FF',
    surface: '#0C4A6E',
    ink: '#082F49',
    primarySupportKind: 'invitation',
  },
  sunset_digital: {
    templateId: 'sunset-embrace',
    label: 'Coucher d\'Amour',
    tagline: 'Pass chaleureux · étreinte',
    tags: ['Sunset', 'Pass'],
    primary: '#FF6B6B',
    accent: '#FFB347',
    text: '#FFF5F5',
    surface: '#4A1942',
    ink: '#2D1B2E',
    primarySupportKind: 'digital',
  },
  couture_editorial: {
    templateId: 'cinema-legacy',
    label: 'Couture Éditoriale',
    tagline: 'Affiche cinéma · héritage',
    tags: ['Cinéma', 'Monument'],
    badge: 'A LOVE STORY',
    primary: '#D4AF37',
    accent: '#1A1A1A',
    text: '#FFFFFF',
    surface: '#0A0A0A',
    ink: '#000000',
    primarySupportKind: 'affiche',
  },
};

function kitKeyFromStyleKit(kit: StyleKit): MariageKitKey | null {
  const name = kit.name as MariageKitKey;
  if (name in MARIAGE_DIRECTIONS) return name;
  const id = kit.invoraKitId ?? kit.id;
  const suffix = id.replace(/^mariage_/, '') as MariageKitKey;
  if (suffix in MARIAGE_DIRECTIONS) return suffix;
  return null;
}

export function artDirectionForKit(kit: StyleKit): ArtDirection | null {
  if (kit.categorySlug !== 'mariage') return null;
  const key = kitKeyFromStyleKit(kit);
  if (!key) return null;
  const spec = MARIAGE_DIRECTIONS[key];
  return {
    templateId: spec.templateId,
    kitIndex: kit.index,
    label: spec.label,
    tagline: spec.tagline,
    tags: spec.tags,
    badge: spec.badge,
    palette: {
      primary: spec.primary,
      accent: spec.accent,
      text: spec.text,
      surface: spec.surface,
      ink: spec.ink,
    },
    primarySupportKind: kit.primarySupportKind ?? spec.primarySupportKind,
  };
}

export function hasSignatureCanvas(kit: StyleKit): boolean {
  return artDirectionForKit(kit) !== null;
}

export function signatureTemplateIdForKit(kit: StyleKit): SignatureTemplateId | null {
  return artDirectionForKit(kit)?.templateId ?? null;
}

export { MARIAGE_DIRECTIONS };
