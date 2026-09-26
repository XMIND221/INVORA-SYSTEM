/** Types du parcours "établissement professionnel" — miroir exact des RPC
 * create_professional_venue / update_venue_profile / update_venue_basics /
 * publish_professional_venue / get_professional_venue_checklist
 * (supabase/migrations/20260808000002_professional_journey.sql). Aucune
 * colonne devinée : chaque champ correspond à une colonne ou clé JSONB réelle.
 */

/** Interrupteurs légers — venue_profile.venueFlags */
export type VenueOperatingFlags = {
  ticketsAtEntry?: boolean;
  ticketsAtEntryDetail?: string;
  cashOnSite?: boolean;
  physicalTicketing?: string;
  multiStepAccess?: string;
};

export type VenueProfile = {
  contactPhone?: string;
  contactEmail?: string;
  website?: string;
  socialLinks?: Record<string, string>;
  openingHours?: string;
  /** Clés JSONB vitrine — lecture publique Phase 8, écriture organisateur Phase 9. */
  galleryUrls?: string[];
  about?: string;
  history?: string;
  accessibility?: string;
  parking?: string;
  /** Texte obligatoire avant publication — ce que fait l’acheteur avec son QR. */
  afterPurchaseInvora?: string;
  /** Ce qui se règle uniquement sur place. */
  onSiteOnly?: string;
  venueFlags?: VenueOperatingFlags;
};

/** Résultat exact de get_professional_venue_checklist. */
export type VenueChecklist = {
  title: boolean;
  description: boolean;
  address: boolean;
  coverImage: boolean;
  contactPhone: boolean;
  contactEmail: boolean;
  openingHours: boolean;
  afterPurchaseInvora: boolean;
  onSiteOnly: boolean;
  logo: boolean;
  hasActiveOffer: boolean;
  applicationApproved: boolean;
  isPublishable: boolean;
};

export type VenueBasicsInput = {
  title?: string;
  description?: string;
  locationAddress?: string;
  coverUrl?: string;
  /** Coords WGS84 — uniquement si mesurées / choisies (jamais inventées). */
  locationLat?: number | null;
  locationLng?: number | null;
};

export type VenueProfileInput = VenueProfile;
