/**
 * Activité d'un établissement :
 * - visitors : lieu qui reçoit des visiteurs (musée, restaurant, lounge…) → offres, passes, scanner d'offres ;
 * - events   : lieu organisateur (salle événementielle…) → événements + mode partenaire ;
 * - both     : les deux.
 */
import type {
  EstablishmentType,
  ProfessionalApplication,
  VenueMode,
} from '@/types/professional-application';

export const VENUE_MODE_LABEL: Record<VenueMode, string> = {
  visitors: 'Accueil de visiteurs',
  events: 'Organisation d’événements',
  both: 'Les deux',
};

export const VENUE_MODE_HINT: Record<VenueMode, string> = {
  visitors: 'Billets, passes et entrées visiteurs',
  events: 'Soirées, salons, conférences, concerts',
  both: 'Accès visiteurs et événements',
};

const EVENT_TYPES: EstablishmentType[] = ['salle_theatre', 'conference', 'foire'];
const BOTH_TYPES: EstablishmentType[] = ['salle_espace_loisirs', 'hotel', 'centre_culturel'];

/** Proposition selon le type — jamais enregistrée sans le choix de l'établissement. */
export function suggestedVenueMode(type: EstablishmentType): VenueMode {
  if (EVENT_TYPES.includes(type)) return 'events';
  if (BOTH_TYPES.includes(type)) return 'both';
  return 'visitors';
}

/** Activité effective : celle choisie, sinon la proposition liée au type. */
export function resolveVenueMode(
  app: Pick<ProfessionalApplication, 'venueMode' | 'establishmentType'> | null | undefined,
): VenueMode {
  if (!app) return 'visitors';
  return app.venueMode ?? suggestedVenueMode(app.establishmentType);
}

export const hostsVisitors = (mode: VenueMode) => mode === 'visitors' || mode === 'both';
export const organizesEvents = (mode: VenueMode) => mode === 'events' || mode === 'both';
