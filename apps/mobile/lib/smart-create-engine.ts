import { defaultBusinessUniverse } from '@/lib/business-universe';
import type { CreativeCategorySlug } from '@/lib/creative-categories';
import { defaultParticipantRoles, defaultCapacityForCategory } from '@/lib/category-access-profiles';
import { defaultVendrePriceForCode, syncVendreDraftTotals } from '@/lib/access-types';
import { invoraCardDraftIdentity } from '@/lib/invora-card/default-variant';
import { universeForCategory } from '@/lib/category-universe';
import { googleMapsUrl } from '@/lib/location-cities';
import type { EventBlueprint } from '@/types/event-os';
import type { ExperienceCreateDraft } from '@/types/experience-create';

/** Préremplit le draft après choix catégorie */
export function applyCategorySmartDefaults(
  categorySlug: CreativeCategorySlug,
  categoryLabel: string,
  options?: { universe?: ExperienceCreateDraft['universe'] },
): Partial<ExperienceCreateDraft> {
  const visual = universeForCategory(categorySlug);
  const universe = options?.universe ?? defaultBusinessUniverse(categorySlug);
  const capacity = defaultCapacityForCategory(categorySlug);

  const participantRoles = defaultParticipantRoles(universe, categorySlug, capacity).map((r) =>
    universe === 'vendre' && r.group === 'guest' && r.quantity > 0
      ? { ...r, priceFcfa: r.priceFcfa ?? defaultVendrePriceForCode(r.code) }
      : r,
  );
  const vendreSync = universe === 'vendre' ? syncVendreDraftTotals(participantRoles) : null;

  return {
    categorySlug,
    categoryLabel,
    universe,
    capacity: vendreSync?.capacity ?? String(capacity),
    accessCount: String(capacity),
    ...invoraCardDraftIdentity(),
    participantRoles,
    subtitle: visual.tagline,
    previewRoleCode: 'standard',
    ...(vendreSync ?? { ticketPriceFcfa: '', ticketQuantity: '0' }),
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

/** Express — titre auto dès la fin de l'étape intent */
export function applyIntentExpressDefaults(
  draft: ExperienceCreateDraft,
): Partial<ExperienceCreateDraft> {
  const patch: Partial<ExperienceCreateDraft> = {};
  if (!draft.title.trim() && draft.categoryLabel) {
    patch.title = draft.categoryLabel;
  }
  if (!draft.date.trim()) {
    patch.date = defaultEventDate();
  }
  return patch;
}

type GpsPrefill = {
  lat: number;
  lng: number;
  city: string;
  address: string;
  country: string;
  region?: string;
};

/** GPS — préremplit le lieu si vide et non « plus tard » */
export function applyGpsLocationPrefill(
  draft: ExperienceCreateDraft,
  detected: GpsPrefill,
): Partial<ExperienceCreateDraft> {
  if (draft.locationPending || draft.locationLat != null) return {};
  const maps = googleMapsUrl(detected.lat, detected.lng, detected.city);
  return {
    location: detected.city,
    locationAddress: detected.address,
    locationLat: detected.lat,
    locationLng: detected.lng,
    locationPlaceId: 'gps-current',
    locationCity: detected.city,
    locationCountry: detected.country,
    locationRegion: detected.region ?? '',
    locationMapsUrl: maps,
  };
}

/** Applique un blueprint complet en un clic */
export function applyBlueprintToDraft(blueprint: EventBlueprint): Partial<ExperienceCreateDraft> {
  return {
    ...applyCategorySmartDefaults(blueprint.categorySlug, blueprint.label.split(' ')[0] ?? blueprint.label, {
      universe: blueprint.universe,
    }),
    universe: blueprint.universe,
    capacity: String(blueprint.capacity),
    accessCount: blueprint.accessCount,
    ticketPriceFcfa: blueprint.ticketPriceFcfa ?? '10000',
    ticketQuantity: blueprint.ticketQuantity ?? blueprint.accessCount,
    title: blueprint.label,
    subtitle: blueprint.description,
  };
}
