import { cloneParticipantRoles } from '@/lib/access-types';
import { resolveBrandingPlan } from '@/lib/branding-resolver';
import { defaultBusinessUniverse } from '@/lib/business-universe';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { universeForCategory } from '@/lib/category-universe';
import { variantsForCategory } from '@/lib/creative-variants';
import { draftFieldsFromStyleKit } from '@/lib/signature-selection';
import { styleKitsForCategory } from '@/lib/style-kits';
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
  seminaire: { capacity: 40, accessCount: '40', variantIndex: 1, roleCodes: ['standard', 'staff', 'scanner'], roleQty: { standard: 35, staff: 4, scanner: 1 } },
  spectacle: { capacity: 400, accessCount: '400', variantIndex: 1, roleCodes: ['standard', 'vip', 'staff', 'scanner'], roleQty: { standard: 320, vip: 60, staff: 10, scanner: 3 } },
  soiree_payante: { capacity: 200, accessCount: '200', variantIndex: 1, roleCodes: ['standard', 'vip', 'staff', 'scanner', 'security'], roleQty: { standard: 150, vip: 30, staff: 10, scanner: 3, security: 4 } },
  evenement_culturel: { capacity: 500, accessCount: '500', variantIndex: 2, roleCodes: ['standard', 'vip', 'press', 'staff', 'scanner'], roleQty: { standard: 400, vip: 60, press: 20, staff: 10, scanner: 3 } },
  foire: { capacity: 300, accessCount: '300', variantIndex: 1, roleCodes: ['standard', 'staff', 'scanner'], roleQty: { standard: 280, staff: 12, scanner: 3 } },
  gala_prive: { capacity: 80, accessCount: '80', variantIndex: 1, roleCodes: ['standard', 'vip', 'vvip', 'staff'], roleQty: { standard: 40, vip: 25, vvip: 10, staff: 5 } },
  ceremonie_religieuse: { capacity: 120, accessCount: '120', variantIndex: 1, roleCodes: ['standard', 'vip', 'staff'], roleQty: { standard: 90, vip: 20, staff: 5 } },
};

const DEFAULT_CATEGORY_FALLBACK = CATEGORY_DEFAULTS.entreprise!;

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
  const defaults = CATEGORY_DEFAULTS[categorySlug] ?? DEFAULT_CATEGORY_FALLBACK;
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
  const kit = branding?.recommendedKit;
  const identity = kit
    ? draftFieldsFromStyleKit(kit)
    : {
        selectedVariant: variants[0]!,
        selectedSubStyleId: '',
        signatureMasterId: null,
        signatureLineId: null,
      };

  return {
    categorySlug,
    categoryLabel,
    universe,
    capacity: String(defaults.capacity),
    accessCount: defaults.accessCount,
    ...identity,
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
  const kits = styleKitsForCategory(blueprint.categorySlug, blueprint.universe);
  const kit = kits[(blueprint.variantIndex - 1) % kits.length] ?? kits[0]!;

  return {
    ...applyCategorySmartDefaults(blueprint.categorySlug, blueprint.label.split(' ')[0] ?? blueprint.label, {
      universe: blueprint.universe,
    }),
    ...draftFieldsFromStyleKit(kit),
    universe: blueprint.universe,
    capacity: String(blueprint.capacity),
    accessCount: blueprint.accessCount,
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
