import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { normalizeCategorySlug } from '@/lib/creative-categories';
import { styleCatalogSlugForCategory } from '@/lib/event-subcategory-families';
import type { ThemeKey } from '@/lib/invora-card/palette';
import type { ExperienceUniverse } from '@/types/experience-create';

export type CategoryFamilyId =
  | 'ceremonies_famille'
  | 'receptions_privees'
  | 'business_pro'
  | 'culture_divertissement'
  | 'sport'
  | 'business_premium';

export type CardLayoutFamily =
  | 'intimate'
  | 'prestige_invite'
  | 'corporate'
  | 'live_ticket'
  | 'cultural';

export type GuestAccessCode =
  | 'standard'
  | 'vip'
  | 'vvip'
  | 'press'
  | 'backstage'
  | 'loge'
  | 'staff';

export type CategoryEventProfile = {
  slug: CreativeCategorySlug;
  familyId: CategoryFamilyId;
  guestCodesInviter: GuestAccessCode[];
  guestCodesVendre: GuestAccessCode[];
  guestLabelInviter: string;
  cardLayout: CardLayoutFamily;
  themeKey: ThemeKey;
  styleCatalogSlug: CreativeCategorySlug;
  defaultCapacity: number;
  /** Retiré des catalogues création — profil legacy uniquement */
  catalogActive: boolean;
};

const FAMILY_INTIMATE: Omit<CategoryEventProfile, 'slug' | 'styleCatalogSlug'> = {
  familyId: 'ceremonies_famille',
  guestCodesInviter: ['standard'],
  guestCodesVendre: [],
  guestLabelInviter: 'Invité',
  cardLayout: 'intimate',
  themeKey: 'champagne_or',
  defaultCapacity: 100,
  catalogActive: true,
};

const PROFILES: Record<CreativeCategorySlug, CategoryEventProfile> = {
  mariage: {
    slug: 'mariage',
    ...FAMILY_INTIMATE,
    themeKey: 'champagne_or',
    styleCatalogSlug: 'mariage',
    defaultCapacity: 150,
  },
  bapteme: {
    slug: 'bapteme',
    ...FAMILY_INTIMATE,
    themeKey: 'bleu_perle',
    styleCatalogSlug: 'bapteme',
    defaultCapacity: 80,
  },
  anniversaire: {
    slug: 'anniversaire',
    ...FAMILY_INTIMATE,
    themeKey: 'violet_prestige',
    styleCatalogSlug: 'anniversaire',
    defaultCapacity: 60,
  },
  ceremonie_religieuse: {
    slug: 'ceremonie_religieuse',
    ...FAMILY_INTIMATE,
    themeKey: 'bleu_perle',
    styleCatalogSlug: 'ceremonie_religieuse',
    defaultCapacity: 80,
  },
  gala_prive: {
    slug: 'gala_prive',
    familyId: 'receptions_privees',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: [],
    guestLabelInviter: 'Invité',
    cardLayout: 'prestige_invite',
    themeKey: 'noir_or',
    styleCatalogSlug: 'gala_prive',
    defaultCapacity: 120,
    catalogActive: true,
  },
  diner_prive: {
    slug: 'diner_prive',
    familyId: 'receptions_privees',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: [],
    guestLabelInviter: 'Invité',
    cardLayout: 'prestige_invite',
    themeKey: 'noir_or',
    styleCatalogSlug: 'gala_prive',
    defaultCapacity: 80,
    catalogActive: true,
  },
  cocktail_prive: {
    slug: 'cocktail_prive',
    familyId: 'receptions_privees',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: [],
    guestLabelInviter: 'Invité',
    cardLayout: 'prestige_invite',
    themeKey: 'noir_or',
    styleCatalogSlug: 'gala_prive',
    defaultCapacity: 100,
    catalogActive: true,
  },
  conference: {
    slug: 'conference',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'bleu_prestige',
    styleCatalogSlug: 'conference',
    defaultCapacity: 200,
    catalogActive: true,
  },
  seminaire: {
    slug: 'seminaire',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'bleu_prestige',
    styleCatalogSlug: 'seminaire',
    defaultCapacity: 120,
    catalogActive: true,
  },
  formation: {
    slug: 'formation',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'bleu_prestige',
    styleCatalogSlug: 'formation',
    defaultCapacity: 80,
    catalogActive: true,
  },
  networking: {
    slug: 'networking',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'bleu_prestige',
    styleCatalogSlug: 'formation',
    defaultCapacity: 100,
    catalogActive: true,
  },
  entreprise: {
    slug: 'entreprise',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'bleu_prestige',
    styleCatalogSlug: 'entreprise',
    defaultCapacity: 120,
    catalogActive: true,
  },
  lancement: {
    slug: 'lancement',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'bleu_prestige',
    styleCatalogSlug: 'lancement',
    defaultCapacity: 150,
    catalogActive: true,
  },
  concert: {
    slug: 'concert',
    familyId: 'culture_divertissement',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'backstage', 'loge', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'live_ticket',
    themeKey: 'rouge_electrique',
    styleCatalogSlug: 'concert',
    defaultCapacity: 500,
    catalogActive: true,
  },
  festival: {
    slug: 'festival',
    familyId: 'culture_divertissement',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'backstage', 'loge', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'live_ticket',
    themeKey: 'orange_neon',
    styleCatalogSlug: 'festival',
    defaultCapacity: 1000,
    catalogActive: true,
  },
  spectacle: {
    slug: 'spectacle',
    familyId: 'culture_divertissement',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'backstage', 'loge', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'live_ticket',
    themeKey: 'rouge_electrique',
    styleCatalogSlug: 'concert',
    defaultCapacity: 400,
    catalogActive: true,
  },
  showcase: {
    slug: 'showcase',
    familyId: 'culture_divertissement',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'backstage', 'loge', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'live_ticket',
    themeKey: 'rouge_electrique',
    styleCatalogSlug: 'showcase',
    defaultCapacity: 200,
    catalogActive: true,
  },
  projection: {
    slug: 'projection',
    familyId: 'culture_divertissement',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'cultural',
    themeKey: 'noir_or',
    styleCatalogSlug: 'projection',
    defaultCapacity: 180,
    catalogActive: true,
  },
  soiree_payante: {
    slug: 'soiree_payante',
    familyId: 'culture_divertissement',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'loge', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'live_ticket',
    themeKey: 'noir_or',
    styleCatalogSlug: 'soiree_payante',
    defaultCapacity: 300,
    catalogActive: true,
  },
  evenement_culturel: {
    slug: 'evenement_culturel',
    familyId: 'culture_divertissement',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'backstage', 'loge', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'cultural',
    themeKey: 'violet_prestige',
    styleCatalogSlug: 'evenement_culturel',
    defaultCapacity: 400,
    catalogActive: true,
  },
  sport: {
    slug: 'sport',
    familyId: 'sport',
    guestCodesInviter: [],
    guestCodesVendre: ['standard', 'vip', 'vvip', 'loge', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'live_ticket',
    themeKey: 'vert_energie',
    styleCatalogSlug: 'sport',
    defaultCapacity: 800,
    catalogActive: true,
  },
  gala: {
    slug: 'gala',
    familyId: 'business_premium',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Invité',
    cardLayout: 'prestige_invite',
    themeKey: 'noir_or',
    styleCatalogSlug: 'gala_prive',
    defaultCapacity: 250,
    catalogActive: true,
  },
  exposition: {
    slug: 'exposition',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'bleu_prestige',
    styleCatalogSlug: 'exposition',
    defaultCapacity: 200,
    catalogActive: false,
  },
  foire: {
    slug: 'foire',
    familyId: 'business_pro',
    guestCodesInviter: ['standard', 'vip', 'press', 'staff'],
    guestCodesVendre: ['standard', 'vip', 'press', 'staff'],
    guestLabelInviter: 'Standard',
    cardLayout: 'corporate',
    themeKey: 'orange_neon',
    styleCatalogSlug: 'foire',
    defaultCapacity: 300,
    catalogActive: false,
  },
};

const FALLBACK_PROFILE = PROFILES.entreprise;

export function categoryEventProfile(categorySlug: CreativeCategorySlug | string): CategoryEventProfile {
  const slug = normalizeCategorySlug(String(categorySlug));
  return PROFILES[slug] ?? { ...FALLBACK_PROFILE, slug };
}

export function guestAccessCodes(
  universe: ExperienceUniverse,
  categorySlug: CreativeCategorySlug | string,
): GuestAccessCode[] {
  const profile = categoryEventProfile(categorySlug);
  return universe === 'vendre' ? profile.guestCodesVendre : profile.guestCodesInviter;
}

export function cardLayoutForCategory(
  categorySlug: CreativeCategorySlug | string,
  universe: ExperienceUniverse = 'inviter',
): CardLayoutFamily {
  const profile = categoryEventProfile(categorySlug);
  if (profile.slug === 'gala' && universe === 'vendre') return 'corporate';
  return profile.cardLayout;
}

export function defaultCapacityForCategory(categorySlug: CreativeCategorySlug | string): number {
  return categoryEventProfile(categorySlug).defaultCapacity;
}

export function guestLabelForCategory(
  universe: ExperienceUniverse,
  categorySlug: CreativeCategorySlug | string,
): string | undefined {
  if (universe !== 'inviter') return undefined;
  return categoryEventProfile(categorySlug).guestLabelInviter;
}

export function styleCatalogForCategory(categorySlug: CreativeCategorySlug | string): CreativeCategorySlug {
  const slug = normalizeCategorySlug(String(categorySlug));
  const profile = PROFILES[slug];
  if (profile) return profile.styleCatalogSlug;
  return styleCatalogSlugForCategory(slug);
}

export function isCatalogActiveSlug(categorySlug: CreativeCategorySlug | string): boolean {
  return categoryEventProfile(categorySlug).catalogActive;
}

export function themeKeyForCategory(categorySlug: CreativeCategorySlug | string): ThemeKey {
  return categoryEventProfile(categorySlug).themeKey;
}
