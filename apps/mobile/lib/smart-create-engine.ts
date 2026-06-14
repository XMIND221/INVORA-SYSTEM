import { cloneParticipantRoles } from '@/lib/access-types';
import { resolveBrandingPlan } from '@/lib/branding-resolver';
import { defaultBusinessUniverse } from '@/lib/business-universe';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { universeForCategory } from '@/lib/category-universe';
import { variantsForCategory } from '@/lib/creative-variants';
import { defaultSubStyleForVariant, graphicSystemIdForVariant } from '@/lib/design-identity-engine';
import { subStylesForSystem } from '@/lib/design-substyles';
import type { EventBlueprint } from '@/types/event-os';
import type { ExperienceCreateDraft } from '@/types/experience-create';

const CATEGORY_DEFAULTS: Partial<
  Record<
    CreativeCategorySlug,
    {
      capacity: number;
      accessCount: string;
      roleCodes: string[];
      roleQty: Record<string, number>;
      variantIndex: number;
    }
  >
> = {
  mariage: { capacity: 150, accessCount: '150', variantIndex: 1, roleCodes: ['standard', 'vip', 'staff', 'scanner'], roleQty: { standard: 100, vip: 30, staff: 8, scanner: 2 } },
  bapteme: { capacity: 80, accessCount: '80', variantIndex: 2, roleCodes: ['standard', 'vip', 'staff'], roleQty: { standard: 60, vip: 15, staff: 5 } },
  anniversaire: { capacity: 60, accessCount: '60', variantIndex: 1, roleCodes: ['standard', 'vip', 'staff'], roleQty: { standard: 45, vip: 10, staff: 5 } },
  conference: { capacity: 200, accessCount: '200', variantIndex: 1, roleCodes: ['standard', 'vip', 'press', 'staff', 'scanner'], roleQty: { standard: 160, vip: 25, press: 10, staff: 8, scanner: 2 } },
  concert: { capacity: 500, accessCount: '500', variantIndex: 1, roleCodes: ['standard', 'vip', 'artist', 'staff', 'scanner', 'security'], roleQty: { standard: 400, vip: 60, artist: 15, staff: 12, scanner: 4, security: 6 } },
  festival: { capacity: 1000, accessCount: '1000', variantIndex: 3, roleCodes: ['standard', 'vip', 'artist', 'staff', 'scanner', 'security'], roleQty: { standard: 800, vip: 120, artist: 30, staff: 20, scanner: 6, security: 10 } },
  gala: { capacity: 250, accessCount: '250', variantIndex: 1, roleCodes: ['standard', 'vip', 'vvip', 'staff', 'scanner'], roleQty: { standard: 150, vip: 50, vvip: 20, staff: 10, scanner: 3 } },
  sport: { capacity: 800, accessCount: '800', variantIndex: 1, roleCodes: ['standard', 'vip', 'staff', 'security', 'scanner'], roleQty: { standard: 650, vip: 100, staff: 20, security: 15, scanner: 5 } },
  networking: { capacity: 80, accessCount: '80', variantIndex: 3, roleCodes: ['standard', 'vip', 'partner', 'staff', 'scanner'], roleQty: { standard: 50, vip: 20, partner: 10, staff: 6, scanner: 2 } },
  formation: { capacity: 40, accessCount: '40', variantIndex: 3, roleCodes: ['standard', 'staff', 'scanner'], roleQty: { standard: 35, staff: 4, scanner: 1 } },
  entreprise: { capacity: 120, accessCount: '120', variantIndex: 2, roleCodes: ['standard', 'vip', 'partner', 'press', 'staff', 'scanner'], roleQty: { standard: 70, vip: 25, partner: 15, press: 8, staff: 6, scanner: 2 } },
  exposition: { capacity: 300, accessCount: '300', variantIndex: 2, roleCodes: ['standard', 'vip', 'press', 'staff', 'scanner'], roleQty: { standard: 220, vip: 40, press: 20, staff: 10, scanner: 3 } },
  experience_vip: { capacity: 50, accessCount: '50', variantIndex: 1, roleCodes: ['standard', 'vip', 'vvip', 'staff'], roleQty: { standard: 20, vip: 20, vvip: 10, staff: 5 } },
};

function applyRoles(
  roles: ReturnType<typeof cloneParticipantRoles>,
  codes: string[],
  quantities: Record<string, number>,
) {
  return roles.map((r) => {
    const enabled = codes.includes(r.code);
    return {
      ...r,
      enabled,
      quantity: enabled ? (quantities[r.code] ?? r.defaultQty) : 0,
    };
  });
}

/** Préremplit le draft après choix catégorie — l'utilisateur modifie, ne part pas de zéro */
export function applyCategorySmartDefaults(
  categorySlug: CreativeCategorySlug,
  categoryLabel: string,
  options?: { universe?: ExperienceCreateDraft['universe'] },
): Partial<ExperienceCreateDraft> {
  const defaults = CATEGORY_DEFAULTS[categorySlug] ?? CATEGORY_DEFAULTS.experience_vip!;
  const visual = universeForCategory(categorySlug);
  const universe = options?.universe ?? defaultBusinessUniverse(categorySlug);

  const branding = resolveBrandingPlan({
    categorySlug,
    categoryLabel,
    title: '',
    subtitle: visual.tagline,
    coverUri: null,
    organizer: '',
    universe,
  });
  const variants = variantsForCategory(categorySlug, universe);
  const variant = branding?.recommendedVariant ?? variants[0]!;
  const subStyle = defaultSubStyleForVariant(variant);

  return {
    categorySlug,
    categoryLabel,
    universe,
    capacity: String(defaults.capacity),
    accessCount: defaults.accessCount,
    selectedVariant: variant,
    selectedSubStyleId: subStyle.id,
    participantRoles: applyRoles(cloneParticipantRoles(), defaults.roleCodes, defaults.roleQty),
    subtitle: visual.tagline,
    previewRoleCode: 'standard',
    ...(universe === 'vendre'
      ? {
          ticketPriceFcfa: visual.layout === 'live' ? '10000' : '5000',
          ticketQuantity: defaults.accessCount,
        }
      : {
          ticketPriceFcfa: '',
          ticketQuantity: '0',
        }),
  };
}

function defaultEventDate(): string {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
}

/** Finalise le draft Express — complète lieu, date, titre avant Mother Card */
export function applyExpressFinalizeDefaults(
  draft: ExperienceCreateDraft,
): Partial<ExperienceCreateDraft> {
  const patch: Partial<ExperienceCreateDraft> = {};

  if (!draft.title.trim() && draft.categoryLabel) {
    patch.title = draft.categoryLabel;
  }
  if (!draft.date.trim()) {
    patch.date = defaultEventDate();
  }
  if (!draft.time.trim()) {
    patch.time = '20:00';
  }
  if (!draft.location.trim() && !draft.locationAddress.trim()) {
    patch.location = 'Lieu à confirmer';
    patch.locationAddress = 'Lieu à confirmer';
  }
  if (!draft.organizer.trim() && draft.subtitle.trim()) {
    patch.organizer = draft.subtitle;
  }

  return patch;
}

/** Applique un blueprint complet en un clic */
export function applyBlueprintToDraft(blueprint: EventBlueprint): Partial<ExperienceCreateDraft> {
  const variants = variantsForCategory(blueprint.categorySlug, blueprint.universe);
  const variant = variants[(blueprint.variantIndex - 1) % variants.length] ?? variants[0]!;
  const systemId = graphicSystemIdForVariant(variant);
  const subStyles = subStylesForSystem(systemId);
  const subStyle = subStyles[(blueprint.subStyleIndex - 1) % subStyles.length] ?? defaultSubStyleForVariant(variant);

  return {
    ...applyCategorySmartDefaults(blueprint.categorySlug, blueprint.label.split(' ')[0] ?? blueprint.label),
    universe: blueprint.universe,
    capacity: String(blueprint.capacity),
    accessCount: blueprint.accessCount,
    selectedVariant: variant,
    selectedSubStyleId: subStyle.id,
    participantRoles: applyRoles(
      cloneParticipantRoles(),
      blueprint.enabledRoleCodes,
      blueprint.roleQuantities,
    ),
    ticketPriceFcfa: blueprint.ticketPriceFcfa ?? '10000',
    ticketQuantity: blueprint.ticketQuantity ?? blueprint.accessCount,
    title: blueprint.label,
    subtitle: blueprint.description,
  };
}
