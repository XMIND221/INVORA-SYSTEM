import { supabase } from '@/lib/supabase';
import { getSupabaseMessage } from '@/lib/supabase-errors';
import { getOrganizerEventById } from '@/services/events.service';
import type { OrganizerEventListItem } from '@/services/events.service';
import type { VenueBasicsInput, VenueChecklist, VenueProfileInput } from '@/types/professional-venue';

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
  });
}

export async function publishProfessionalVenue(eventId: string): Promise<void> {
  await rpc('publish_professional_venue', { p_event_id: eventId });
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
  checklist: getVenueChecklist,
  get: getMyVenue,
};
