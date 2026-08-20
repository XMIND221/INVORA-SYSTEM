import type { CreativeCategorySlug } from '@/lib/creative-categories';
import type { MotherCardUniverse } from '@/lib/mother-card';
import {
  EVENT_SUBCATEGORIES,
  SUBCATEGORY_GROUP_LABELS,
  type EventSubcategory,
  type SubcategoryGroupId,
  type SubcategorySection,
} from '@/lib/event-subcategories';
import { INVORA_V1 } from '@/lib/invora-v1';
import {
  findV1FamilyByLabel,
  findV1VariantByLabel,
  invoraV1FamiliesForInviter,
  styleCatalogSlugFromV1Families,
} from '@/lib/invora-v1-families';

const IMG = (id: string) =>
  `https://images.unsplash.com/${id}?w=600&q=80&auto=format&fit=crop`;

export type SubcategoryVariant = {
  /** Identifiant unique (V1 : plusieurs labels peuvent partager un slug canonique). */
  id: string;
  slug: CreativeCategorySlug;
  label: string;
  description: string;
  image: string;
};

export type SubcategoryFamily = {
  id: string;
  label: string;
  hint: string;
  image: string;
  /** Slug canonique pour charger les 10 kits visuels */
  styleCatalogSlug: CreativeCategorySlug;
  variants: SubcategoryVariant[];
};

type MacroFamilyDef = {
  id: string;
  label: string;
  hint: string;
  image: string;
  styleCatalogSlug: CreativeCategorySlug;
  slugs: CreativeCategorySlug[];
};

/** Sous-catégories canoniques INVITER — vision produit */
const INVITER_MACRO_FAMILIES: MacroFamilyDef[] = [
  {
    id: 'ceremonies_famille',
    label: 'Famille & Célébrations',
    hint: 'Mariage · Baptême · Anniversaire · Cérémonie · Gala privé',
    image: IMG('photo-1661332306744-70f9ed1a7f40'),
    styleCatalogSlug: 'mariage',
    slugs: ['mariage', 'bapteme', 'anniversaire', 'ceremonie_religieuse', 'gala_prive'],
  },
  {
    id: 'business_pro',
    label: 'Business & Professionnel',
    hint: 'Business professionnel · Événement d\'entreprise',
    image: IMG('photo-1540575467063-178a50c2df87'),
    styleCatalogSlug: 'conference',
    slugs: ['conference', 'entreprise'],
  },
];

/** Sous-catégories canoniques VENDRE — vision produit */
const VENDRE_MACRO_FAMILIES: MacroFamilyDef[] = [
  {
    id: 'billetterie_publique',
    label: 'Billetterie publique',
    hint: 'Concert · Spectacle · Festival · Sport · Gala',
    image: IMG('photo-1470229722913-7c0e2dbbafd3'),
    styleCatalogSlug: 'concert',
    slugs: [
      'concert',
      'spectacle',
      'festival',
      'showcase',
      'gala',
      'sport',
      'foire',
      'evenement_culturel',
    ],
  },
];

export function subcategoryImageForSlug(
  slug: CreativeCategorySlug,
  universe: MotherCardUniverse,
  categoryLabel?: string | null,
): string | undefined {
  // V1 INVITER : Mother Cards officielles du catalogue familles (packs locaux).
  // IMPORTANT — plusieurs types partagent le même slug créatif (`conference`, `formation`…).
  // Toujours résoudre par label (unique) AVANT tout match par slug.
  if (universe === 'inviter' && INVORA_V1.inviterOnly) {
    const label = categoryLabel?.trim();
    if (label) {
      const byLabel = findV1VariantByLabel(label);
      if (byLabel?.image) return byLabel.image;
    }

    // Slug seul : rester dans la famille du label si connue, sinon 1er match (legacy).
    const family =
      (label ? findV1FamilyByLabel(label) : undefined) ??
      invoraV1FamiliesForInviter().find((f) => f.variants.some((v) => v.slug === slug));
    const bySlug = family?.variants.find((v) => v.slug === slug);
    if (bySlug?.image) return bySlug.image;

    for (const f of invoraV1FamiliesForInviter()) {
      const hit = f.variants.find((v) => v.slug === slug);
      if (hit?.image) return hit.image;
    }
  }

  const legacy = variantForSlug(slug, universe);
  if (legacy) return legacy.image;

  return undefined;
}

function variantForSlug(
  slug: CreativeCategorySlug,
  universe: MotherCardUniverse,
): SubcategoryVariant | null {
  const entry = EVENT_SUBCATEGORIES.find((s) => s.slug === slug && s.universe === universe);
  if (!entry) return null;

  const labelOverrides: Partial<Record<CreativeCategorySlug, string>> = {
    conference: 'Business professionnel',
  };

  return {
    id: entry.id,
    slug: entry.slug,
    label: labelOverrides[entry.slug] ?? entry.label,
    description: entry.description,
    image: entry.image,
  };
}

function buildFamily(def: MacroFamilyDef, universe: MotherCardUniverse): SubcategoryFamily | null {
  const variants = def.slugs
    .map((slug) => variantForSlug(slug, universe))
    .filter((v): v is SubcategoryVariant => v !== null);
  if (variants.length === 0) return null;
  return {
    id: def.id,
    label: def.label,
    hint: def.hint,
    image: def.image,
    styleCatalogSlug: def.styleCatalogSlug,
    variants,
  };
}

export function subcategoryFamiliesForUniverse(universe: MotherCardUniverse): SubcategoryFamily[] {
  if (universe === 'inviter' && INVORA_V1.inviterOnly) {
    return invoraV1FamiliesForInviter();
  }
  const defs = universe === 'vendre' ? VENDRE_MACRO_FAMILIES : INVITER_MACRO_FAMILIES;
  return defs
    .map((def) => buildFamily(def, universe))
    .filter((f): f is SubcategoryFamily => f !== null);
}

export function isFamilySelected(
  family: SubcategoryFamily,
  categorySlug: CreativeCategorySlug | '' | undefined,
  categoryLabel?: string | null,
): boolean {
  if (!categorySlug && !categoryLabel) return false;
  if (categoryLabel) {
    return family.variants.some((v) => v.label === categoryLabel);
  }
  return family.variants.some((v) => v.slug === categorySlug);
}

/** Slug kit visuel pour une sous-catégorie (famille macro ou slug lui-même). */
export function styleCatalogSlugForCategory(
  slug: CreativeCategorySlug,
  universe?: MotherCardUniverse,
  categoryLabel?: string | null,
): CreativeCategorySlug {
  if ((universe === 'inviter' || !universe) && INVORA_V1.inviterOnly) {
    return styleCatalogSlugFromV1Families(slug, categoryLabel);
  }
  const universes: MotherCardUniverse[] = universe ? [universe] : ['inviter', 'vendre'];
  if (categoryLabel?.trim()) {
    for (const u of universes) {
      for (const family of subcategoryFamiliesForUniverse(u)) {
        if (family.variants.some((v) => v.label === categoryLabel.trim())) {
          return family.styleCatalogSlug;
        }
      }
    }
  }
  for (const u of universes) {
    for (const family of subcategoryFamiliesForUniverse(u)) {
      if (family.variants.some((v) => v.slug === slug)) {
        return family.styleCatalogSlug;
      }
    }
  }
  return slug;
}

function groupIdForV1Family(familyId: string): SubcategoryGroupId {
  if (familyId === 'business_pro' || familyId === 'institutionnel_officiel') return 'business_pro';
  if (familyId === 'culture_tradition') return 'culture_divertissement';
  return 'famille_ceremonies';
}

/** Source unique create : familles V1 INVITER, sinon liste legacy. */
export function catalogEntriesForUniverse(universe: MotherCardUniverse): EventSubcategory[] {
  if (universe === 'inviter' && INVORA_V1.inviterOnly) {
    return invoraV1FamiliesForInviter().flatMap((family) =>
      family.variants.map(
        (v): EventSubcategory => ({
          id: v.id,
          slug: v.slug,
          label: v.label,
          description: v.description,
          image: v.image,
          universe: 'inviter',
          groupId: groupIdForV1Family(family.id),
          intent: 'guest_list',
        }),
      ),
    );
  }
  return EVENT_SUBCATEGORIES.filter((s) => s.universe === universe);
}

export function catalogSectionsForUniverse(universe: MotherCardUniverse): SubcategorySection[] {
  const items = catalogEntriesForUniverse(universe);
  const order: SubcategoryGroupId[] = [];
  for (const item of items) {
    if (!order.includes(item.groupId)) order.push(item.groupId);
  }
  return order.map((groupId) => ({
    groupId,
    title: SUBCATEGORY_GROUP_LABELS[groupId],
    data: items.filter((s) => s.groupId === groupId),
  }));
}

export function isCatalogSlugForUniverse(
  slug: CreativeCategorySlug,
  universe: MotherCardUniverse,
): boolean {
  return catalogEntriesForUniverse(universe).some((s) => s.slug === slug);
}
