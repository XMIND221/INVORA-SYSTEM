import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import {
  isPublicVenueListingStatus,
  venueListingGap,
} from '@/lib/venue-visitor-listing';
import { getOrganizerEventById } from '@/services/events.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import { venueFlagsToJson } from '@/lib/venue-readiness-playbook';
import type { VenueBasicsInput, VenueChecklist, VenueProfileInput } from '@/types/professional-venue';

export type VenueListedResult =
  | { listed: true }
  | { listed: false; reason: string };

/** Codes exacts levés par RAISE EXCEPTION côté backend (20260808000002_professional_journey.sql)
 * — traduits ici pour l'affichage, jamais masqués (le code brut reste dans e.message si non reconnu). */
const ERROR_LABELS: Record<string, string> = {
  auth_required: 'Vous devez être connecté pour effectuer cette action.',
  no_approved_application:
    "Aucun dossier professionnel approuvé n'a été trouvé sur votre compte.",
  venue_already_created: 'Un établissement existe déjà pour ce dossier professionnel.',
  forbidden: "Vous n'êtes pas autorisé à modifier cet établissement.",
  not_a_professional_venue: "Cet établissement n'est plus reconnu comme un lieu professionnel.",
  professional_venue_requires_approved_application:
    "Votre dossier professionnel n'est plus approuvé — la publication est bloquée.",
  professional_venue_profile_incomplete_or_unauthorized:
    'Le profil établissement est incomplet — complétez tous les champs requis avant de publier.',
  logo_required: 'Le logo de l’établissement est obligatoire.',
  invalid_coordinates: 'Coordonnées GPS invalides.',
};

function toFriendlyError(error: unknown): Error {
  const raw = getSupabaseMessage(error).trim();
  return new Error(ERROR_LABELS[raw] ?? (raw || 'Une erreur est survenue.'));
}

async function rpc<T>(fn: string, args: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.rpc(fn, args);
  if (error) throw toFriendlyError(error);
  return data as T;
}

/** Crée l'établissement — nécessite un dossier professionnel approuvé (vérifié serveur).
 * Retourne l'id du nouvel événement/lieu, à réutiliser pour toutes les étapes suivantes. */
export async function createProfessionalVenue(input: VenueBasicsInput): Promise<string> {
  return rpc<string>('create_professional_venue', {
    p_title: input.title,
    p_description: input.description ?? null,
    p_location_address: input.locationAddress ?? null,
    p_cover_url: input.coverUrl ?? null,
  });
}

export async function updateVenueBasics(
  eventId: string,
  input: VenueBasicsInput,
): Promise<void> {
  const hasCoords =
    input.locationLat != null &&
    input.locationLng != null &&
    Number.isFinite(input.locationLat) &&
    Number.isFinite(input.locationLng);

  await rpc('update_venue_basics', {
    p_event_id: eventId,
    p_title: input.title ?? null,
    p_description: input.description ?? null,
    p_location_address: input.locationAddress ?? null,
    p_cover_url: input.coverUrl ?? null,
    p_location_lat: hasCoords ? input.locationLat : null,
    p_location_lng: hasCoords ? input.locationLng : null,
  });
}

export async function updateVenueProfile(
  eventId: string,
  input: VenueProfileInput,
): Promise<void> {
  await rpc('update_venue_profile', {
    p_event_id: eventId,
    p_contact_phone: input.contactPhone ?? null,
    p_contact_email: input.contactEmail ?? null,
    p_website: input.website ?? null,
    p_social_links: input.socialLinks ?? null,
    p_opening_hours: input.openingHours ?? null,
    p_about: input.about ?? null,
    p_history: input.history ?? null,
    p_gallery_urls: input.galleryUrls ?? null,
    p_accessibility: input.accessibility ?? null,
    p_parking: input.parking ?? null,
    p_after_purchase_invora: input.afterPurchaseInvora ?? null,
    p_on_site_only: input.onSiteOnly ?? null,
    p_venue_flags: input.venueFlags ? venueFlagsToJson(input.venueFlags) : null,
  });
}

export async function publishProfessionalVenue(eventId: string): Promise<void> {
  await rpc('publish_professional_venue', { p_event_id: eventId });
}

/**
 * Un accès actif n’est visible dans l’espace visiteur que si le lieu est
 * public. Publie l’établissement si le profil le permet.
 */
export async function ensureProfessionalVenueListed(
  eventId: string,
): Promise<VenueListedResult> {
  try {
    const { data, error } = await supabase
      .from('events')
      .select('status, visibility, is_professional_venue')
      .eq('id', eventId)
      .maybeSingle();
    if (error) throw error;
    if (!data) {
      return { listed: false, reason: 'Établissement introuvable.' };
    }
    if (!data.is_professional_venue) {
      return { listed: true };
    }
    if (isPublicVenueListingStatus(String(data.status ?? ''), String(data.visibility ?? ''))) {
      return { listed: true };
    }

    const checklist = await getVenueChecklist(eventId);
    const gap = venueListingGap(checklist);
    if (gap) return { listed: false, reason: gap };

    await publishProfessionalVenue(eventId);
    return { listed: true };
  } catch (e) {
    const raw = getSupabaseMessage(e).trim();
    return {
      listed: false,
      reason: ERROR_LABELS[raw] ?? (raw || "La publication de l’établissement a échoué."),
    };
  }
}

export async function unpublishProfessionalVenue(eventId: string): Promise<void> {
  await rpc('unpublish_professional_venue', { p_event_id: eventId });
}

export async function getVenueChecklist(eventId: string): Promise<VenueChecklist> {
  return rpc<VenueChecklist>('get_professional_venue_checklist', { p_event_id: eventId });
}

/** Relit l'établissement depuis Supabase — jamais un état local mis en cache.
 * Réutilise le chemin déjà employé pour les événements organisateur classiques. */
export async function getMyVenue(
  userId: string,
  eventId: string,
): Promise<OrganizerEventListItem | null> {
  return getOrganizerEventById(userId, eventId);
}

export const professionalVenueService = {
  create: createProfessionalVenue,
  updateBasics: updateVenueBasics,
  updateProfile: updateVenueProfile,
  publish: publishProfessionalVenue,
  unpublish: unpublishProfessionalVenue,
  ensureListed: ensureProfessionalVenueListed,
  checklist: getVenueChecklist,
  get: getMyVenue,
};
